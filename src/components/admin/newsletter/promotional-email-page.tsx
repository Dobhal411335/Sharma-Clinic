"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  Send,
} from "lucide-react";

import { RichTextEditor } from "@/components/admin/cms/editor/rich-text-editor";
import { AdminAppShell } from "@/components/layout/admin-app-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { showError, showSuccess } from "@/lib/toast";
import { cn } from "@/lib/utils";

interface NewsletterSubscriber {
  id: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SendPromotionalEmailResult {
  sentCount: number;
  failedCount: number;
  totalRecipients: number;
}

async function parseApiJson<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => null)) as
    | {
        success?: boolean;
        data?: T;
        error?: { message?: string } | string;
        message?: string;
      }
    | null;

  if (!response.ok || payload?.success === false) {
    const msg =
      (typeof payload?.error === "object" && payload.error?.message) ||
      (typeof payload?.error === "string" && payload.error) ||
      payload?.message ||
      "Request failed";
    throw new Error(msg);
  }

  return (payload?.data ?? payload) as T;
}

export function PromotionalEmailPage() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmails, setSelectedEmails] = useState<Set<string>>(new Set());
  const [subject, setSubject] = useState("");
  const [messageHtml, setMessageHtml] = useState("");
  const [editorKey, setEditorKey] = useState(0);
  const [isSending, setIsSending] = useState(false);

  const loadSubscribers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/newsletter/subscribers", {
        cache: "no-store",
      });
      const data = await parseApiJson<NewsletterSubscriber[]>(response);
      setSubscribers(data);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to load newsletter subscribers";
      setError(msg);
      showError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/newsletter/subscribers", { cache: "no-store" })
      .then((response) => parseApiJson<NewsletterSubscriber[]>(response))
      .then((data) => {
        if (!cancelled) {
          setSubscribers(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          const msg =
            err instanceof Error
              ? err.message
              : "Failed to load newsletter subscribers";
          setError(msg);
          showError(msg);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeSubscribers = useMemo(
    () => subscribers.filter((sub) => sub.isActive),
    [subscribers],
  );

  const filteredSubscribers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeSubscribers;
    return activeSubscribers.filter((sub) => sub.email.toLowerCase().includes(q));
  }, [activeSubscribers, searchQuery]);

  const isAllSelected = useMemo(() => {
    if (activeSubscribers.length === 0) return false;
    return activeSubscribers.every((sub) => selectedEmails.has(sub.email));
  }, [activeSubscribers, selectedEmails]);

  const isSomeSelected = useMemo(() => {
    if (isAllSelected || activeSubscribers.length === 0) return false;
    return activeSubscribers.some((sub) => selectedEmails.has(sub.email));
  }, [activeSubscribers, selectedEmails, isAllSelected]);

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedEmails(new Set());
    } else {
      setSelectedEmails(new Set(activeSubscribers.map((sub) => sub.email)));
    }
  };

  const handleToggleEmail = (email: string) => {
    const next = new Set(selectedEmails);
    if (next.has(email)) {
      next.delete(email);
    } else {
      next.add(email);
    }
    setSelectedEmails(next);
  };

  const handleCancel = () => {
    setSubject("");
    setMessageHtml("");
    setEditorKey((prev) => prev + 1);
  };

  const handleSend = async () => {
    if (selectedEmails.size === 0) {
      showError("Please select at least one recipient email address.");
      return;
    }
    if (!subject.trim()) {
      showError("Please provide an email subject.");
      return;
    }
    const cleanMessage = messageHtml.replace(/<[^>]*>/g, "").trim();
    if (!cleanMessage && !messageHtml.includes("<img")) {
      showError("Please write an email message description.");
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch("/api/admin/newsletter/promotional-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipients: Array.from(selectedEmails),
          subject: subject.trim(),
          messageHtml,
        }),
      });
      const result = await parseApiJson<SendPromotionalEmailResult>(response);

      showSuccess(
        `Promotional email sent successfully to ${result.sentCount} recipient(s)!` +
          (result.failedCount > 0 ? ` (${result.failedCount} failed)` : ""),
      );

      setSubject("");
      setMessageHtml("");
      setEditorKey((prev) => prev + 1);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to send promotional email";
      showError(msg);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AdminAppShell>
      <div className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertTitle>Failed to load subscribers</AlertTitle>
            <AlertDescription className="flex items-center justify-between">
              <span>{error}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={loadSubscribers}
                className="ml-4 h-7 text-xs"
              >
                <RefreshCw className="mr-1.5 size-3" /> Retry
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4 xl:col-span-4">
            <div className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                  All Subscribed Users:{" "}
                  <span className="font-semibold text-foreground">
                    {activeSubscribers.length}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  onClick={loadSubscribers}
                  disabled={isLoading}
                  title="Refresh subscriber list"
                >
                  <RefreshCw
                    className={cn("size-3.5", isLoading && "animate-spin text-primary")}
                  />
                </Button>
              </div>

              <div className="flex items-center justify-between border-b border-border/80 pb-3">
                <label className="group flex cursor-pointer items-center gap-3">
                  <Checkbox
                    checked={
                      isAllSelected ? true : isSomeSelected ? "indeterminate" : false
                    }
                    onCheckedChange={handleToggleSelectAll}
                    disabled={activeSubscribers.length === 0}
                    className="data-checked:border-primary data-checked:bg-primary"
                  />
                  <span className="text-sm font-bold text-foreground transition-colors group-hover:text-primary">
                    Select Recipients ({selectedEmails.size})
                  </span>
                </label>
                {selectedEmails.size > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
                    onClick={() => setSelectedEmails(new Set())}
                  >
                    Clear
                  </Button>
                )}
              </div>

              {subscribers.length > 5 && (
                <div className="relative">
                  <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-9 pl-8 text-xs"
                  />
                </div>
              )}

              <div className="max-h-[580px] space-y-2 overflow-y-auto pr-1">
                {isLoading && subscribers.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground">
                    <Loader2 className="size-6 animate-spin text-primary" />
                    <span className="text-xs">Loading subscribers...</span>
                  </div>
                ) : filteredSubscribers.length === 0 ? (
                  <div className="space-y-2 rounded-lg border border-dashed border-border px-4 py-12 text-center text-xs text-muted-foreground">
                    <Mail className="mx-auto size-8 text-muted-foreground/50" />
                    <p className="font-medium text-foreground">No subscribers found</p>
                    <p>
                      {searchQuery
                        ? "No matching emails for this search."
                        : "When visitors subscribe in the website footer, they will appear here."}
                    </p>
                  </div>
                ) : (
                  filteredSubscribers.map((subscriber) => {
                    const isSelected = selectedEmails.has(subscriber.email);

                    return (
                      <div
                        key={subscriber.id}
                        onClick={() => handleToggleEmail(subscriber.email)}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-3 text-sm transition-all select-none",
                          isSelected
                            ? "border-primary bg-primary/5 shadow-sm"
                            : "border-border bg-background shadow-xs hover:bg-muted/40",
                        )}
                      >
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => handleToggleEmail(subscriber.email)}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              "truncate text-xs font-medium sm:text-sm",
                              isSelected
                                ? "font-semibold text-foreground"
                                : "text-muted-foreground",
                            )}
                          >
                            {subscriber.email}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 xl:col-span-8">
            <div className="space-y-6 rounded-xl border border-border bg-card p-6 shadow-sm">
              <div className="border-b border-border/80 pb-4">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  Send Promotional Email
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Compose promotional announcements, clinic updates, and offers for selected subscribers.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email-subject" className="text-sm font-medium text-foreground">
                  Email Subject
                </Label>
                <Input
                  id="email-subject"
                  placeholder="Enter email subject..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={isSending}
                  className="h-10 text-sm"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-foreground">
                  Email Message
                </Label>
                <div className="overflow-hidden rounded-lg border border-border transition-all focus-within:ring-2 focus-within:ring-primary/20">
                  <RichTextEditor
                    key={editorKey}
                    value={messageHtml}
                    onChange={setMessageHtml}
                    placeholder="Write your promotional email here..."
                    minHeightClassName="min-h-[340px]"
                    disabled={isSending}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-border/80 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isSending || (!subject && !messageHtml)}
                  className="px-5 text-sm"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleSend}
                  disabled={
                    isSending ||
                    selectedEmails.size === 0 ||
                    !subject.trim() ||
                    !messageHtml.trim()
                  }
                  className="gap-2 px-6 text-sm shadow-sm"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Sending to {selectedEmails.size} Recipient(s)...
                    </>
                  ) : (
                    <>
                      <Send className="size-4" />
                      Send to Selected ({selectedEmails.size})
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminAppShell>
  );
}

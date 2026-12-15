"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AdminAppShell } from "@/components/layout/admin-app-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { CareerResumeAccess } from "@/features/careers/career-applications.types";

function previewSrc(access: CareerResumeAccess): string {
  if (access.mimeType === "application/pdf") return access.url;
  return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(access.url)}`;
}

export function CareerResumePage({ applicationId }: { applicationId: string }) {
  const [access, setAccess] = useState<CareerResumeAccess | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    void fetch(
      `/api/admin/careers/applications/${encodeURIComponent(applicationId)}/resume`,
      { cache: "no-store" },
    )
      .then(async (res) => {
        const payload = (await res.json().catch(() => null)) as
          | {
              success?: boolean;
              data?: CareerResumeAccess;
              error?: { message?: string } | string;
              message?: string;
            }
          | null;
        if (!res.ok || payload?.success === false) {
          const msg =
            (typeof payload?.error === "object" && payload.error?.message) ||
            (typeof payload?.error === "string" && payload.error) ||
            payload?.message ||
            "Résumé could not be opened";
          throw new Error(msg);
        }
        return (payload?.data ?? payload) as CareerResumeAccess;
      })
      .then((result) => {
        if (!cancelled) setAccess(result);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Résumé could not be opened",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [applicationId]);

  return (
    <AdminAppShell>
      <div className="space-y-4">
        <Button type="button" variant="outline" asChild>
          <Link href="/admin/career-applications">Back to applications</Link>
        </Button>
        {error ? (
          <Alert variant="destructive">
            <AlertTitle>Résumé unavailable</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        {access ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium">{access.fileName}</p>
              <a
                href={access.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Open file
              </a>
            </div>
            <iframe
              title={access.fileName}
              src={previewSrc(access)}
              className="h-[80vh] w-full rounded-lg border border-border bg-white"
            />
          </div>
        ) : !error ? (
          <p className="text-sm text-muted-foreground">Loading résumé...</p>
        ) : null}
      </div>
    </AdminAppShell>
  );
}

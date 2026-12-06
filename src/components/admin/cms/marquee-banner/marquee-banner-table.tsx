"use client";

import { Link2, List, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import type { MarqueeBannerItem } from "@/types/marquee-banner";

type MarqueeBannerTableProps = {
  items: MarqueeBannerItem[];
  onEdit: (item: MarqueeBannerItem) => void;
  onDelete: (item: MarqueeBannerItem) => void;
  onToggleActive: (item: MarqueeBannerItem) => void;
};

export function MarqueeBannerTable({
  items,
  onEdit,
  onDelete,
  onToggleActive,
}: MarqueeBannerTableProps) {
  const sorted = [...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <Card className="overflow-hidden border-border bg-card shadow-sm">
      <CardHeader className="border-b border-border/70 pb-5">
        <div className="flex items-center gap-2">
          <List className="h-5 w-5 text-muted-foreground" />
          <CardTitle className="text-lg font-semibold">Existing Marquee Items</CardTitle>
        </div>
        <CardDescription>
          Manage the scrolling announcements and links shown on the landing page.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-muted-foreground">
              <tr>
                <th className="w-12 px-4 py-3 text-center font-medium">#</th>
                <th className="px-3 py-3 font-medium">Name</th>
                <th className="px-3 py-3 font-medium">URL Link</th>
                <th className="w-20 px-3 py-3 text-center font-medium">Order</th>
                <th className="w-28 px-3 py-3 text-center font-medium">Status</th>
                <th className="w-32 px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length > 0 ? (
                sorted.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-border/70 last:border-0 hover:bg-muted/30"
                  >
                    <td className="px-4 py-4 text-center text-muted-foreground">
                      {index + 1}
                    </td>
                    <td className="px-3 py-4 font-semibold text-foreground">{item.name}</td>
                    <td className="px-3 py-4">
                      {item.url ? (
                        <span className="inline-flex max-w-[240px] items-center gap-1.5 truncate text-xs font-medium text-primary">
                          <Link2 className="size-3.5 shrink-0" />
                          {item.url}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">No link</span>
                      )}
                    </td>
                    <td className="px-3 py-4 text-center text-muted-foreground">
                      {item.order ?? 0}
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex flex-col items-center gap-1.5">
                        <Switch
                          checked={item.active}
                          onCheckedChange={() => onToggleActive(item)}
                          aria-label={`Toggle ${item.name}`}
                        />
                        <Badge variant={item.active ? "default" : "secondary"} className="text-[10px]">
                          {item.active ? "Active" : "Hidden"}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => onEdit(item)}
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => onDelete(item)}
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                    No marquee items added yet. Use the form above to add one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

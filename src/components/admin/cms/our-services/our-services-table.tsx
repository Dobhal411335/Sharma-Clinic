"use client";

import { ImageIcon, Link2, Pencil, Stethoscope, Trash2 } from "lucide-react";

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
import type { OurServiceItem } from "@/types/our-services";

type OurServicesTableProps = {
  items: OurServiceItem[];
  onEdit: (item: OurServiceItem) => void;
  onDelete: (item: OurServiceItem) => void;
  onToggleActive: (item: OurServiceItem) => void;
};

export function OurServicesTable({
  items,
  onEdit,
  onDelete,
  onToggleActive,
}: OurServicesTableProps) {
  const sorted = [...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <Card className="overflow-hidden border-border bg-card shadow-sm">
      <CardHeader className="border-b border-border/70 pb-5">
        <div className="flex items-center gap-2">
          <Stethoscope className="h-5 w-5 text-muted-foreground" />
          <CardTitle className="text-lg font-semibold">Existing Service Cards</CardTitle>
        </div>
        <CardDescription>
          Edit, toggle visibility, or delete service cards displayed on the landing page.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-muted-foreground">
              <tr>
                <th className="w-12 px-4 py-3 text-center font-medium">#</th>
                <th className="w-24 px-3 py-3 text-center font-medium">Image</th>
                <th className="px-3 py-3 font-medium">Title &amp; Sub Description</th>
                <th className="px-3 py-3 font-medium">Button URL</th>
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
                    <td className="px-3 py-4">
                      <div className="relative mx-auto size-16 overflow-hidden rounded-lg border border-border bg-muted/40">
                        {item.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element -- remote uploaded service image
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="absolute top-1/2 left-1/2 size-5 -translate-x-1/2 -translate-y-1/2 text-muted-foreground/50" />
                        )}
                      </div>
                    </td>
                    <td className="max-w-xs px-3 py-4">
                      <p className="font-semibold text-foreground">{item.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    </td>
                    <td className="px-3 py-4">
                      <span className="inline-flex max-w-[180px] items-center gap-1.5 truncate text-xs font-medium text-primary">
                        <Link2 className="size-3.5 shrink-0" />
                        {item.buttonUrl || "/services"}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-center text-muted-foreground">
                      {item.order ?? 0}
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex flex-col items-center gap-1.5">
                        <Switch
                          checked={item.active}
                          onCheckedChange={() => onToggleActive(item)}
                          aria-label={`Toggle ${item.title}`}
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
                          aria-label={`Edit ${item.title}`}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => onDelete(item)}
                          aria-label={`Delete ${item.title}`}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                    No service cards added yet. Use the form above to create your first card.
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

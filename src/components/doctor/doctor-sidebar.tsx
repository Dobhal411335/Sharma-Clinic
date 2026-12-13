"use client";

import {
  ClipboardList,
  IdCard,
  LayoutDashboard,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { companyDisplayName } from "@/data/site";
import { useCompanyBasicInfo } from "@/providers/company-basic-info-provider";

import { doctorNav, type DoctorIconName } from "./sidebar";

const ICONS: Record<DoctorIconName, LucideIcon> = {
  "layout-dashboard": LayoutDashboard,
  "clipboard-list": ClipboardList,
  "id-card": IdCard,
};

function NavIcon({ name }: { name?: DoctorIconName }) {
  if (!name) return null;
  const Icon = ICONS[name];
  return <Icon aria-hidden className="size-4 shrink-0" strokeWidth={1.5} />;
}

export function DoctorSidebar({
  email,
  signOut,
}: {
  email?: string | null;
  signOut: ReactNode;
}) {
  const company = useCompanyBasicInfo();
  const brandName = companyDisplayName(company.companyName);
  const pathname = usePathname();

  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader className="border-b border-sidebar-border px-3 py-4">
        <p className="font-label text-xs font-semibold tracking-wider text-soft-mint/80 uppercase">Doctor</p>
        <p className="mt-1 font-title text-base leading-snug font-semibold text-on-primary">{brandName}</p>
      </SidebarHeader>
      <SidebarContent className="overflow-hidden">
        <ScrollArea className="h-full">
          <SidebarGroup>
            <SidebarMenu>
              {doctorNav.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={
                      item.href === pathname ||
                      (item.href !== "/doctor/dashboard" &&
                        pathname.startsWith(`${item.href}/`))
                    }
                    tooltip={item.title}
                    className="data-[active=true]:bg-surface data-[active=true]:text-primary data-[active=true]:hover:bg-surface data-[active=true]:hover:text-primary"
                  >
                    <Link href={item.href}>
                      <NavIcon name={item.icon} />
                      <span className="font-label text-sm font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </ScrollArea>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        {email ? <p className="truncate px-2 font-body text-xs text-soft-mint">{email}</p> : null}
        {signOut}
      </SidebarFooter>
    </Sidebar>
  );
}

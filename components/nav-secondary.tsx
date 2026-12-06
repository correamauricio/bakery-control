"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { UserProfileProps } from "@/types/auth";

export interface NavSecondaryItem {
  title: string;
  url?: string;
  onClick?: () => void;
  icon: React.ReactNode;
  roles?: string[];
}

export function NavSecondary({
  items,
  user,
  ...props
}: {
  items: NavSecondaryItem[];
  user: UserProfileProps;
} & React.ComponentPropsWithoutRef<typeof SidebarGroup>) {
  const pathname = usePathname();

  return (
    <SidebarGroup {...props}>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            if (
              item.roles &&
              (!user?.role || !item.roles.includes(user.role))
            ) {
              return null;
            }

            const isActive = item.url
              ? pathname === item.url || pathname.startsWith(`${item.url}/`)
              : false;

            return (
              <SidebarMenuItem key={item.title}>
                {item.url ? (
                  <SidebarMenuButton
                    isActive={isActive}
                    render={<Link href={item.url} />}
                  >
                    {item.icon}
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                ) : (
                  <SidebarMenuButton type="button" onClick={item.onClick}>
                    {item.icon}
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                )}
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

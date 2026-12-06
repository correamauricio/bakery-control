"use client";

import * as React from "react";

import { NavMain } from "@/components/nav-main";
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  IconHome,
  IconBuildingStore,
  IconPackage,
  IconDashboard,
  IconListDetails,
  IconChartBar,
  IconFolder,
  IconUsers,
  IconCamera,
  IconFileDescription,
  IconFileAi,
  IconSettings,
  IconHelp,
  IconSearch,
  IconDatabase,
  IconReport,
  IconFileWord,
  IconInnerShadowTop,
  IconUserShield,
} from "@tabler/icons-react";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { UserProfileProps } from "@/types/auth";

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Início",
      url: ROUTES.home,
      icon: <IconHome />,
    },
    {
      title: "Produtos",
      url: ROUTES.products.list,
      icon: <IconPackage />,
    },
    {
      title: "Compra de estoque",
      url: ROUTES.quotations.list,
      icon: <IconBuildingStore />,
    },
  ],
  navSecondary: [
    {
      title: "Ajuda",
      url: "#",
      icon: <IconHelp />,
    },
    {
      title: "Admin",
      url: ROUTES.admin,
      icon: <IconUserShield />,
      roles: ["admin"],
    },
  ],
};

export function AppSidebar({
  user,
  ...props
}: { user: UserProfileProps } & React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="data-[slot=sidebar-menu-button]:p-1.5!"
              render={<Link href={ROUTES.home} />}
            >
              <IconInnerShadowTop className="size-5!" />
              <span className="text-base font-semibold">Padaria Vó Maria</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} user={user} />
        <NavSecondary
          items={data.navSecondary}
          user={user}
          className="mt-auto"
        />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
}

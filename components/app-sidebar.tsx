"use client";

import * as React from "react";

import { NavMain } from "@/components/nav-main";
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import { OrganizationSwitcher } from "@/components/organization-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import {
  IconHome,
  IconBuildingStore,
  IconPackage,
  IconTruckDelivery,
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
  IconUserShield,
} from "@tabler/icons-react";
import { ROUTES } from "@/constants/routes";
import type { OrganizationSummary } from "@/services/organization.service";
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
      title: "Fornecedores",
      url: ROUTES.suppliers.list,
      icon: <IconTruckDelivery />,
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
  organizations,
  activeOrganizationId,
  ...props
}: {
  user: UserProfileProps;
  organizations: OrganizationSummary[];
  activeOrganizationId?: string | null;
} & React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <OrganizationSwitcher
          organizations={organizations}
          activeOrganizationId={activeOrganizationId}
        />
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

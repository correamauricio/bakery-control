"use client";

import * as React from "react";
import {
  IconBuildingStore,
  IconHelp,
  IconHome,
  IconPackage,
  IconTruckDelivery,
  IconUserShield,
} from "@tabler/icons-react";

import { NavMain } from "@/components/nav-main";
import { NavSecondary, type NavSecondaryItem } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import { OrganizationSwitcher } from "@/components/organization-switcher";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { ROUTES } from "@/constants/routes";
import type { OrganizationSummary } from "@/services/organization.service";
import type { UserProfileProps } from "@/types/auth";

const navMainItems = [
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
];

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
  const [helpOpen, setHelpOpen] = React.useState(false);

  const navSecondaryItems: NavSecondaryItem[] = [
    {
      title: "Ajuda",
      icon: <IconHelp />,
      onClick: () => setHelpOpen(true),
    },
    {
      title: "Admin",
      url: ROUTES.admin,
      icon: <IconUserShield />,
      roles: ["admin"],
    },
  ];

  return (
    <>
      <Sidebar collapsible="offcanvas" {...props}>
        <SidebarHeader>
          <OrganizationSwitcher
            organizations={organizations}
            activeOrganizationId={activeOrganizationId}
          />
        </SidebarHeader>
        <SidebarContent>
          <NavMain items={navMainItems} user={user} />
          <NavSecondary
            items={navSecondaryItems}
            user={user}
            className="mt-auto"
          />
        </SidebarContent>
        <SidebarFooter>
          <NavUser user={user} />
        </SidebarFooter>
      </Sidebar>

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Como utilizar o sistema</DialogTitle>
            <DialogDescription>
              Fluxo recomendado para gerenciar as compras da sua padaria.
            </DialogDescription>
          </DialogHeader>
          <ol className="flex flex-col gap-3 text-sm text-muted-foreground">
            <li>
              <span className="font-medium text-foreground">
                1. Categorias e Produtos:
              </span>{" "}
              Acesse <strong>Produtos</strong>, cadastre suas categorias e os
              insumos utilizados na produção.
            </li>
            <li>
              <span className="font-medium text-foreground">
                2. Fornecedores:
              </span>{" "}
              Em <strong>Fornecedores</strong>, mantenha os nomes e números de
              WhatsApp atualizados.
            </li>
            <li>
              <span className="font-medium text-foreground">
                3. Orçamentos via WhatsApp:
              </span>{" "}
              Em <strong>Compra de estoque</strong>, crie uma cotação com itens
              e fornecedores e envie a mensagem formatada com um clique.
            </li>
          </ol>
          <DialogFooter>
            <Button type="button" onClick={() => setHelpOpen(false)}>
              Entendi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

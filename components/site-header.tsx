"use client";

import { usePathname } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ROUTES } from "@/constants/routes";

interface SiteHeaderProps {
  activeOrganizationName?: string | null;
}

function resolvePageTitle(pathname: string): string {
  if (pathname === ROUTES.home) return "Início";
  if (pathname.startsWith(ROUTES.products.list)) return "Produtos";
  if (pathname.startsWith(ROUTES.suppliers.list)) return "Fornecedores";
  if (pathname === ROUTES.quotations.new) return "Novo orçamento";
  if (pathname.startsWith(`${ROUTES.quotations.list}/`)) {
    return "Detalhes do orçamento";
  }
  if (pathname.startsWith(ROUTES.quotations.list)) return "Compra de estoque";
  if (pathname.startsWith(ROUTES.admin)) return "Administração";
  return "Padaria Vó Maria";
}

export function SiteHeader({ activeOrganizationName }: SiteHeaderProps) {
  const pathname = usePathname();
  const title = resolvePageTitle(pathname);

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 h-4 data-vertical:self-auto"
        />
        <h1 className="truncate text-base font-medium">{title}</h1>
        {activeOrganizationName && (
          <Badge variant="secondary" className="ml-auto hidden sm:inline-flex">
            {activeOrganizationName}
          </Badge>
        )}
      </div>
    </header>
  );
}

import Link from "next/link";
import {
  IconCheck,
  IconClipboardList,
  IconPackage,
  IconTruckDelivery,
} from "@tabler/icons-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ROUTES } from "@/constants/routes";
import type { DashboardData } from "@/services/dashboard.service";

interface DashboardKpisProps {
  data: DashboardData;
}

export function DashboardKpis({ data }: DashboardKpisProps) {
  const cards = [
    {
      title: "Produtos cadastrados",
      value: data.totalProducts,
      subtitle: `${data.totalCategories} ${data.totalCategories === 1 ? "categoria" : "categorias"}`,
      href: ROUTES.products.list,
      icon: IconPackage,
    },
    {
      title: "Fornecedores",
      value: data.totalSuppliers,
      subtitle: "Contatos prontos para WhatsApp",
      href: ROUTES.suppliers.list,
      icon: IconTruckDelivery,
    },
    {
      title: "Orçamentos em aberto",
      value: data.openQuotations,
      subtitle: `${data.totalQuotations} ${data.totalQuotations === 1 ? "orçamento no total" : "orçamentos no total"}`,
      href: ROUTES.quotations.list,
      icon: IconClipboardList,
    },
    {
      title: "Orçamentos concluídos",
      value: data.doneQuotations,
      subtitle: "Compras finalizadas",
      href: ROUTES.quotations.list,
      icon: IconCheck,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.title}
            href={card.href}
            className="block rounded-xl transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Card size="sm" className="h-full">
              <CardHeader className="flex flex-row items-center justify-between pb-1">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </CardTitle>
                <Icon className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="flex flex-col gap-0.5">
                <span className="text-2xl font-bold tracking-tight">
                  {card.value}
                </span>
                <span className="text-xs text-muted-foreground">
                  {card.subtitle}
                </span>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}

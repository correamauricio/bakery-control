import Link from "next/link";
import {
  IconChevronRight,
  IconMessageCirclePlus,
  IconPackage,
  IconTruckDelivery,
} from "@tabler/icons-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { QUOTATION_STATUS_META } from "@/constants/quotation";
import { ROUTES } from "@/constants/routes";
import { formatDateBR } from "@/lib/formatters";
import type { DashboardRecentQuotation } from "@/services/dashboard.service";

interface RecentQuotationsProps {
  quotations: DashboardRecentQuotation[];
}

export function RecentQuotations({ quotations }: RecentQuotationsProps) {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Ações rápidas</CardTitle>
          <CardDescription>
            Acesse os principais fluxos de compra de insumos.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Button
            className="justify-between"
            nativeButton={false}
            render={<Link href={ROUTES.quotations.new} />}
          >
            <span className="flex items-center gap-2">
              <IconMessageCirclePlus className="size-4" />
              Novo orçamento
            </span>
            <IconChevronRight className="size-4" />
          </Button>
          <Button
            variant="outline"
            className="justify-between"
            nativeButton={false}
            render={<Link href={ROUTES.products.list} />}
          >
            <span className="flex items-center gap-2">
              <IconPackage className="size-4" />
              Gerenciar produtos
            </span>
            <IconChevronRight className="size-4" />
          </Button>
          <Button
            variant="outline"
            className="justify-between"
            nativeButton={false}
            render={<Link href={ROUTES.suppliers.list} />}
          >
            <span className="flex items-center gap-2">
              <IconTruckDelivery className="size-4" />
              Gerenciar fornecedores
            </span>
            <IconChevronRight className="size-4" />
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div className="flex flex-col gap-1">
            <CardTitle>Orçamentos recentes</CardTitle>
            <CardDescription>Últimas cotações registradas.</CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href={ROUTES.quotations.list} />}
          >
            Ver todos
          </Button>
        </CardHeader>
        <CardContent>
          {quotations.length === 0 ? (
            <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
              Nenhum orçamento criado ainda.
            </p>
          ) : (
            <div className="flex flex-col divide-y">
              {quotations.map((item) => {
                const statusMeta = QUOTATION_STATUS_META[item.status];
                return (
                  <Link
                    key={item.id}
                    href={ROUTES.quotations.detail(item.id)}
                    className="flex items-center justify-between gap-2 py-2.5 transition-colors hover:bg-muted/40"
                  >
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium text-foreground">
                        {item.title}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDateBR(item.createdAt)}
                      </span>
                    </div>
                    <Badge variant={statusMeta.variant} className="shrink-0">
                      {statusMeta.label}
                    </Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconChevronRight,
  IconDots,
  IconEye,
  IconMessageCirclePlus,
  IconPlus,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import { toast } from "sonner";

import { getQuotationsAction } from "@/actions/quotation.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  QUOTATION_STATUS_META,
  QUOTATION_STATUS_OPTIONS,
  type QuotationStatus,
} from "@/constants/quotation";
import { ROUTES } from "@/constants/routes";
import { formatDateBR } from "@/lib/formatters";
import type {
  PaginatedQuotations,
  QuotationListItem,
} from "@/services/quotation.service";
import { DeleteQuotationDialog } from "./delete-quotation-dialog";

interface QuotationsListProps {
  initialData: PaginatedQuotations;
}

const ALL_STATUS = "all";

export function QuotationsList({ initialData }: QuotationsListProps) {
  const router = useRouter();
  const [data, setData] = React.useState(initialData);
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState<string>(ALL_STATUS);
  const [isPending, startTransition] = React.useTransition();
  const [deletingQuotation, setDeletingQuotation] =
    React.useState<QuotationListItem | null>(null);

  const fetchPage = React.useCallback(
    (nextPage: number, nextSearch: string, nextStatus: string) => {
      startTransition(async () => {
        const result = await getQuotationsAction({
          page: nextPage,
          pageSize: data.pageSize,
          search: nextSearch.trim() || undefined,
          status:
            nextStatus !== ALL_STATUS
              ? (nextStatus as QuotationStatus)
              : undefined,
        });

        if (!result.success) {
          toast.error(result.error);
          return;
        }

        setData(result.data);
      });
    },
    [data.pageSize],
  );

  const handleDeleteSuccess = React.useCallback(() => {
    const targetPage =
      data.items.length === 1 && data.page > 1 ? data.page - 1 : data.page;

    fetchPage(targetPage, search, status);
    router.refresh();
  }, [data.items.length, data.page, fetchPage, router, search, status]);

  const isFirstRender = React.useRef(true);
  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      fetchPage(1, search, status);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, status, fetchPage]);

  const selectedStatusLabel =
    status === ALL_STATUS
      ? "Todos os status"
      : (QUOTATION_STATUS_META[status as QuotationStatus]?.label ??
        "Todos os status");

  return (
    <div className="flex flex-col gap-6">
      <Item
        variant="outline"
        size="sm"
        render={
          <Link href={ROUTES.quotations.new}>
            <ItemMedia>
              <IconMessageCirclePlus className="size-5" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Novo orçamento</ItemTitle>
              <ItemDescription>
                Monte sua lista de produtos e envie o pedido de orçamento para
                os fornecedores pelo WhatsApp.
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <IconChevronRight className="size-4" />
            </ItemActions>
          </Link>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-xs">
              <IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar orçamento..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="pl-8"
              />
            </div>

            <Select
              value={status}
              onValueChange={(value) => {
                if (value) setStatus(value);
              }}
            >
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue>{selectedStatusLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_STATUS}>Todos os status</SelectItem>
                {QUOTATION_STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {isPending && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Spinner className="size-3.5" />
                <span>Atualizando...</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
            <span className="text-sm text-muted-foreground">
              {data.total} {data.total === 1 ? "orçamento" : "orçamentos"}
            </span>
            <Button
              nativeButton={false}
              render={<Link href={ROUTES.quotations.new} />}
            >
              <IconPlus data-icon="inline-start" />
              Novo orçamento
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Título</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Itens</TableHead>
                <TableHead>Envios</TableHead>
                <TableHead>Criado em</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.length > 0 ? (
                data.items.map((item) => {
                  const statusMeta = QUOTATION_STATUS_META[item.status];
                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <Link
                          href={ROUTES.quotations.detail(item.id)}
                          className="font-medium text-foreground hover:underline"
                        >
                          {item.title}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusMeta.variant}>
                          {statusMeta.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {item.itemCount}{" "}
                        {item.itemCount === 1 ? "item" : "itens"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {item.supplierCount === 0
                          ? "Sem fornecedores"
                          : `${item.sentCount}/${item.supplierCount} enviados`}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDateBR(item.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button variant="ghost" className="size-8 p-0" />
                            }
                          >
                            <span className="sr-only">Abrir menu</span>
                            <IconDots className="size-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuGroup>
                              <DropdownMenuLabel>Ações</DropdownMenuLabel>
                              <DropdownMenuItem
                                render={
                                  <Link
                                    href={ROUTES.quotations.detail(item.id)}
                                  />
                                }
                              >
                                <IconEye />
                                Ver detalhes e enviar
                              </DropdownMenuItem>
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => setDeletingQuotation(item)}
                            >
                              <IconTrash />
                              Excluir orçamento
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Nenhum orçamento encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-muted-foreground">
            Página {data.page} de {data.totalPages}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchPage(data.page - 1, search, status)}
              disabled={isPending || data.page <= 1}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchPage(data.page + 1, search, status)}
              disabled={isPending || data.page >= data.totalPages}
            >
              Próxima
            </Button>
          </div>
        </div>
      </div>

      <DeleteQuotationDialog
        quotation={deletingQuotation}
        open={Boolean(deletingQuotation)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setDeletingQuotation(null);
          }
        }}
        onSuccess={handleDeleteSuccess}
      />
    </div>
  );
}

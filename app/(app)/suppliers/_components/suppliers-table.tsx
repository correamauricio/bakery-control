"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  IconBrandWhatsapp,
  IconDots,
  IconEdit,
  IconPlus,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import { toast } from "sonner";

import { getSuppliersAction } from "@/actions/supplier.actions";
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
  buildWhatsAppUrl,
  formatDateBR,
  formatPhoneBR,
} from "@/lib/formatters";
import type {
  PaginatedSuppliers,
  SupplierListItem,
} from "@/services/supplier.service";
import { DeleteSupplierDialog } from "./delete-supplier-dialog";
import { SupplierFormDialog } from "./supplier-form-dialog";

interface SuppliersTableProps {
  initialData: PaginatedSuppliers;
}

export function SuppliersTable({ initialData }: SuppliersTableProps) {
  const router = useRouter();
  const [data, setData] = React.useState(initialData);
  const [search, setSearch] = React.useState("");
  const [isPending, startTransition] = React.useTransition();

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingSupplier, setEditingSupplier] =
    React.useState<SupplierListItem | null>(null);
  const [deletingSupplier, setDeletingSupplier] =
    React.useState<SupplierListItem | null>(null);

  const fetchPage = React.useCallback(
    (nextPage: number, nextSearch: string) => {
      startTransition(async () => {
        const result = await getSuppliersAction({
          page: nextPage,
          pageSize: data.pageSize,
          search: nextSearch.trim() || undefined,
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

  const handleMutationSuccess = React.useCallback(
    (deleted?: boolean) => {
      const targetPage =
        deleted && data.items.length === 1 && data.page > 1
          ? data.page - 1
          : data.page;

      fetchPage(targetPage, search);
      router.refresh();
    },
    [data.items.length, data.page, fetchPage, router, search],
  );

  const isFirstRender = React.useRef(true);
  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      fetchPage(1, search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, fetchPage]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative w-full sm:max-w-xs">
            <IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome ou telefone..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-8"
            />
          </div>

          {isPending && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Spinner className="size-3.5" />
              <span>Atualizando...</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <span className="text-sm text-muted-foreground">
            {data.total} {data.total === 1 ? "fornecedor" : "fornecedores"}
          </span>

          <Button
            type="button"
            onClick={() => {
              setEditingSupplier(null);
              setFormOpen(true);
            }}
          >
            <IconPlus data-icon="inline-start" />
            Novo fornecedor
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fornecedor</TableHead>
              <TableHead>Telefone / WhatsApp</TableHead>
              <TableHead>Cadastrado em</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.length > 0 ? (
              data.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-foreground">
                    {item.name}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span>{formatPhoneBR(item.phone)}</span>
                      <Button
                        size="xs"
                        variant="outline"
                        nativeButton={false}
                        render={
                          <a
                            href={buildWhatsAppUrl(item.phone)}
                            target="_blank"
                            rel="noopener noreferrer"
                          />
                        }
                      >
                        <IconBrandWhatsapp data-icon="inline-start" />
                        WhatsApp
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDateBR(item.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={<Button variant="ghost" className="size-8 p-0" />}
                      >
                        <span className="sr-only">Abrir menu</span>
                        <IconDots className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuGroup>
                          <DropdownMenuLabel>Ações</DropdownMenuLabel>
                          <DropdownMenuItem
                            onClick={() => {
                              setEditingSupplier(item);
                              setFormOpen(true);
                            }}
                          >
                            <IconEdit />
                            Editar fornecedor
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            render={
                              <a
                                href={buildWhatsAppUrl(item.phone)}
                                target="_blank"
                                rel="noopener noreferrer"
                              />
                            }
                          >
                            <IconBrandWhatsapp />
                            Abrir WhatsApp
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setDeletingSupplier(item)}
                        >
                          <IconTrash />
                          Excluir fornecedor
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="h-24 text-center text-muted-foreground"
                >
                  Nenhum fornecedor encontrado.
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
            onClick={() => fetchPage(data.page - 1, search)}
            disabled={isPending || data.page <= 1}
          >
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchPage(data.page + 1, search)}
            disabled={isPending || data.page >= data.totalPages}
          >
            Próxima
          </Button>
        </div>
      </div>

      <SupplierFormDialog
        open={formOpen}
        onOpenChange={(nextOpen) => {
          setFormOpen(nextOpen);
          if (!nextOpen) {
            setEditingSupplier(null);
          }
        }}
        supplier={editingSupplier}
        onSuccess={() => handleMutationSuccess(false)}
      />

      <DeleteSupplierDialog
        supplier={deletingSupplier}
        open={Boolean(deletingSupplier)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setDeletingSupplier(null);
          }
        }}
        onSuccess={() => handleMutationSuccess(true)}
      />
    </div>
  );
}

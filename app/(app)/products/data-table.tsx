"use client";

import * as React from "react";
import {
  useTable,
  type ColumnDef,
  type RowData,
  type SortingState,
} from "@tanstack/react-table";
import { IconSearch } from "@tabler/icons-react";
import { toast } from "sonner";

import { getProductsAction } from "@/actions/product.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import type {
  PaginatedProducts,
  ProductCategoryOption,
} from "@/services/product.service";
import { features, type DataTableFeatures } from "./data-table-features";

interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<DataTableFeatures, TData>[];
  initialData: PaginatedProducts & { items: TData[] };
  categories: ProductCategoryOption[];
}

const ALL_CATEGORIES = "all";

export function DataTable<TData extends RowData>({
  columns,
  initialData,
  categories,
}: DataTableProps<TData>) {
  const [data, setData] = React.useState(initialData);
  const [search, setSearch] = React.useState("");
  const [categoryId, setCategoryId] = React.useState<string>(ALL_CATEGORIES);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [rowSelection, setRowSelection] = React.useState({});
  const [isPending, startTransition] = React.useTransition();

  const fetchPage = React.useCallback(
    (nextPage: number, nextSearch: string, nextCategoryId: string) => {
      startTransition(async () => {
        const result = await getProductsAction({
          page: nextPage,
          pageSize: data.pageSize,
          search: nextSearch.trim() || undefined,
          categoryId:
            nextCategoryId !== ALL_CATEGORIES ? nextCategoryId : undefined,
        });

        if (!result.success) {
          toast.error(result.error);
          return;
        }

        setData(result.data as PaginatedProducts & { items: TData[] });
        setRowSelection({});
      });
    },
    [data.pageSize],
  );

  // Debounce search input updates while keeping initial SSR render intact
  const isFirstRender = React.useRef(true);
  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      fetchPage(1, search, categoryId);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, categoryId, fetchPage]);

  const table = useTable({
    features,
    data: data.items,
    columns,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      rowSelection,
    },
  });

  const selectedCategoryLabel =
    categoryId === ALL_CATEGORIES
      ? "Todas as categorias"
      : (categories.find((c) => c.id === categoryId)?.name ??
        "Todas as categorias");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar produto..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-8"
            />
          </div>

          <Select
            value={categoryId}
            onValueChange={(value) => {
              if (value) setCategoryId(value);
            }}
          >
            <SelectTrigger className="w-full sm:w-52">
              <SelectValue>{selectedCategoryLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_CATEGORIES}>
                Todas as categorias
              </SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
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

        <div className="text-sm text-muted-foreground">
          {data.total} {data.total === 1 ? "produto" : "produtos"}
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  Nenhum produto encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} de{" "}
          {table.getRowModel().rows.length} selecionado(s)
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Página {data.page} de {data.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchPage(data.page - 1, search, categoryId)}
            disabled={isPending || data.page <= 1}
          >
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchPage(data.page + 1, search, categoryId)}
            disabled={isPending || data.page >= data.totalPages}
          >
            Próxima
          </Button>
        </div>
      </div>
    </div>
  );
}

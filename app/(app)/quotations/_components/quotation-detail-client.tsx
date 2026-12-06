"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconArrowLeft,
  IconBrandWhatsapp,
  IconCheck,
  IconClock,
  IconCopy,
  IconEdit,
  IconTrash,
} from "@tabler/icons-react";
import { toast } from "sonner";

import {
  toggleSupplierSentAction,
  updateQuotationStatusAction,
} from "@/actions/quotation.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import {
  buildWhatsAppUrl,
  formatDateBR,
  formatPhoneBR,
  formatQuantity,
} from "@/lib/formatters";
import { buildQuotationWhatsAppMessage } from "@/lib/quotation-message";
import type { ProductOption } from "@/services/product.service";
import type {
  QuotationDetail,
  QuotationSupplierRequestDetail,
} from "@/services/quotation.service";
import type { SupplierOption } from "@/services/supplier.service";
import { DeleteQuotationDialog } from "./delete-quotation-dialog";
import { QuotationForm } from "./quotation-form";

interface QuotationDetailClientProps {
  quotation: QuotationDetail;
  products: ProductOption[];
  suppliers: SupplierOption[];
}

export function QuotationDetailClient({
  quotation,
  products,
  suppliers,
}: QuotationDetailClientProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = React.useState(false);
  const [pendingSupplierId, setPendingSupplierId] = React.useState<
    string | null
  >(null);

  const message = React.useMemo(
    () =>
      buildQuotationWhatsAppMessage({
        organizationName: quotation.organizationName,
        title: quotation.title,
        items: quotation.items.map((item) => ({
          productName: item.productName,
          quantity: item.quantity,
          unit: item.unit,
          notes: item.notes,
        })),
      }),
    [quotation],
  );

  async function handleStatusChange(nextStatus: string | null) {
    if (!nextStatus || nextStatus === quotation.status) return;

    setIsUpdatingStatus(true);
    try {
      const result = await updateQuotationStatusAction({
        id: quotation.id,
        status: nextStatus as QuotationStatus,
      });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success("Status do orçamento atualizado.");
      router.refresh();
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  async function handleToggleSent(
    supplierId: string,
    nextSent: boolean,
    silent = false,
  ) {
    setPendingSupplierId(supplierId);
    try {
      const result = await toggleSupplierSentAction({
        quotationId: quotation.id,
        supplierId,
        sent: nextSent,
      });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      if (!silent) {
        toast.success(
          nextSent
            ? "Envio marcado como concluído."
            : "Envio marcado como pendente.",
        );
      }
      router.refresh();
    } finally {
      setPendingSupplierId(null);
    }
  }

  async function handleSendWhatsApp(request: QuotationSupplierRequestDetail) {
    const url = buildWhatsAppUrl(request.supplierPhone, message);
    window.open(url, "_blank", "noopener,noreferrer");

    if (!request.sent) {
      await handleToggleSent(request.supplierId, true, true);
      toast.success(`Orçamento marcado como enviado para ${request.supplierName}.`);
    }
  }

  async function handleCopyMessage() {
    await navigator.clipboard.writeText(message);
    toast.success("Mensagem copiada para a área de transferência.");
  }

  if (isEditing) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsEditing(false)}
          >
            <IconArrowLeft data-icon="inline-start" />
            Voltar aos detalhes
          </Button>
        </div>

        <QuotationForm
          mode="edit"
          organizationName={quotation.organizationName}
          products={products}
          suppliers={suppliers}
          initialQuotation={quotation}
          onCancel={() => setIsEditing(false)}
          onSuccess={() => {
            setIsEditing(false);
            router.refresh();
          }}
        />
      </div>
    );
  }

  const statusMeta = QUOTATION_STATUS_META[quotation.status];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <div>
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2"
              nativeButton={false}
              render={<Link href={ROUTES.quotations.list} />}
            >
              <IconArrowLeft data-icon="inline-start" />
              Voltar para orçamentos
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {quotation.title}
            </h1>
            <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
          </div>

          <p className="text-sm text-muted-foreground">
            Criado em {formatDateBR(quotation.createdAt, true)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={quotation.status}
            onValueChange={(value) => void handleStatusChange(value)}
            disabled={isUpdatingStatus}
          >
            <SelectTrigger className="w-40">
              <SelectValue>{statusMeta.label}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {QUOTATION_STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            onClick={() => setIsEditing(true)}
          >
            <IconEdit data-icon="inline-start" />
            Editar
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={() => setDeleteOpen(true)}
          >
            <IconTrash data-icon="inline-start" />
            Excluir
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Itens solicitados</CardTitle>
          <CardDescription>
            {quotation.items.length}{" "}
            {quotation.items.length === 1
              ? "produto incluído"
              : "produtos incluídos"}{" "}
            neste pedido de orçamento.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Quantidade</TableHead>
                  <TableHead>Observações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quotation.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium text-foreground">
                      {item.productName}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{item.categoryName}</Badge>
                    </TableCell>
                    <TableCell>
                      {formatQuantity(item.quantity)} {item.unit}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.notes || "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <CardTitle>Mensagem do orçamento</CardTitle>
              <CardDescription>
                Copie ou envie diretamente pelo WhatsApp dos fornecedores.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleCopyMessage()}
            >
              <IconCopy data-icon="inline-start" />
              Copiar
            </Button>
          </CardHeader>
          <CardContent>
            <pre className="max-h-80 overflow-y-auto rounded-lg border bg-muted/40 p-3 font-sans text-xs whitespace-pre-wrap text-foreground">
              {message}
            </pre>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Envio aos fornecedores</CardTitle>
            <CardDescription>
              Acompanhe quais fornecedores já receberam este orçamento.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {quotation.supplierRequests.length === 0 ? (
              <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4 text-sm">
                <p className="text-muted-foreground">
                  Nenhum fornecedor selecionado para este orçamento.
                </p>
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                  >
                    Selecionar fornecedores
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {quotation.supplierRequests.map((request) => {
                  const isRowPending =
                    pendingSupplierId === request.supplierId;

                  return (
                    <div
                      key={request.id}
                      className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-foreground">
                            {request.supplierName}
                          </span>
                          <Badge
                            variant={request.sent ? "default" : "secondary"}
                          >
                            {request.sent ? (
                              <>
                                <IconCheck className="size-3" />
                                Enviado
                              </>
                            ) : (
                              <>
                                <IconClock className="size-3" />
                                Pendente
                              </>
                            )}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatPhoneBR(request.supplierPhone)}
                          {request.sent && request.sentAt
                            ? ` • Enviado em ${formatDateBR(request.sentAt, true)}`
                            : ""}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => void handleSendWhatsApp(request)}
                          disabled={isRowPending}
                        >
                          <IconBrandWhatsapp data-icon="inline-start" />
                          Enviar no WhatsApp
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            void handleToggleSent(
                              request.supplierId,
                              !request.sent,
                            )
                          }
                          disabled={isRowPending}
                        >
                          {isRowPending && (
                            <Spinner data-icon="inline-start" />
                          )}
                          {request.sent ? "Marcar pendente" : "Marcar enviado"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <DeleteQuotationDialog
        quotation={{ id: quotation.id, title: quotation.title }}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onSuccess={() => {
          router.push(ROUTES.quotations.list);
          router.refresh();
        }}
      />
    </div>
  );
}

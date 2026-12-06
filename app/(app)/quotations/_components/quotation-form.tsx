"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import {
  createQuotationAction,
  updateQuotationAction,
} from "@/actions/quotation.actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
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
  PRODUCT_UNIT_OPTIONS,
  QUOTATION_STATUS_META,
  QUOTATION_STATUS_OPTIONS,
} from "@/constants/quotation";
import { ROUTES } from "@/constants/routes";
import { formatPhoneBR, formatQuantity } from "@/lib/formatters";
import { buildQuotationWhatsAppMessage } from "@/lib/quotation-message";
import type { ProductOption } from "@/services/product.service";
import type { QuotationDetail } from "@/services/quotation.service";
import type { SupplierOption } from "@/services/supplier.service";
import {
  createQuotationSchema,
  type CreateQuotationInput,
} from "@/validations/quotation.schema";

interface QuotationFormProps {
  mode: "create" | "edit";
  organizationName: string;
  products: ProductOption[];
  suppliers: SupplierOption[];
  initialQuotation?: QuotationDetail;
  onCancel?: () => void;
  onSuccess?: (id: string) => void;
}

export function QuotationForm({
  mode,
  organizationName,
  products,
  suppliers,
  initialQuotation,
  onCancel,
  onSuccess,
}: QuotationFormProps) {
  const router = useRouter();

  const defaultValues = React.useMemo<CreateQuotationInput>(() => {
    if (initialQuotation) {
      return {
        title: initialQuotation.title,
        status: initialQuotation.status,
        items:
          initialQuotation.items.length > 0
            ? initialQuotation.items.map((item) => ({
                productId: item.productId,
                quantity: formatQuantity(item.quantity),
                unit: item.unit,
                notes: item.notes ?? "",
              }))
            : [{ productId: "", quantity: "1", unit: "un", notes: "" }],
        supplierIds: initialQuotation.supplierRequests.map(
          (req) => req.supplierId,
        ),
      };
    }

    return {
      title: "",
      status: "open",
      items: [{ productId: "", quantity: "1", unit: "un", notes: "" }],
      supplierIds: [],
    };
  }, [initialQuotation]);

  const form = useForm<CreateQuotationInput>({
    resolver: zodResolver(createQuotationSchema),
    mode: "onTouched",
    defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const watchedTitle = useWatch({ control: form.control, name: "title" });
  const watchedItems = useWatch({ control: form.control, name: "items" });

  const productMap = React.useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products],
  );

  const previewMessage = React.useMemo(() => {
    const formattedItems = (watchedItems ?? [])
      .filter((item) => Boolean(item.productId))
      .map((item) => ({
        productName: productMap.get(item.productId)?.name ?? "Produto",
        quantity: item.quantity || "1",
        unit: item.unit || "un",
        notes: item.notes,
      }));

    return buildQuotationWhatsAppMessage({
      organizationName,
      title: watchedTitle ?? "",
      items: formattedItems,
    });
  }, [organizationName, productMap, watchedItems, watchedTitle]);

  async function onSubmit(values: CreateQuotationInput) {
    if (mode === "edit" && initialQuotation) {
      const result = await updateQuotationAction({
        id: initialQuotation.id,
        ...values,
      });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success("Orçamento atualizado com sucesso.");
      if (onSuccess) {
        onSuccess(result.data.id);
      }
      router.refresh();
      return;
    }

    const result = await createQuotationAction(values);
    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success("Orçamento criado com sucesso.");
    if (onSuccess) {
      onSuccess(result.data.id);
      return;
    }
    router.push(ROUTES.quotations.detail(result.data.id));
    router.refresh();
  }

  if (products.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Nenhum produto cadastrado</CardTitle>
          <CardDescription>
            Você precisa cadastrar ao menos um produto antes de criar um
            orçamento.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            nativeButton={false}
            render={<Link href={ROUTES.products.list} />}
          >
            Ir para Produtos
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-6"
    >
      <Card>
        <CardHeader>
          <CardTitle>Dados gerais</CardTitle>
          <CardDescription>
            Defina um título identificador e o status inicial da cotação.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Controller
                name="title"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="quotation-title">
                      Título do orçamento
                    </FieldLabel>
                    <Input
                      {...field}
                      id="quotation-title"
                      placeholder="Ex.: Reposição de farináceos - Semana 1"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <Controller
              name="status"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="quotation-status">Status</FieldLabel>
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      if (value) field.onChange(value);
                    }}
                  >
                    <SelectTrigger
                      id="quotation-status"
                      className="w-full"
                      aria-invalid={fieldState.invalid}
                    >
                      <SelectValue>
                        {QUOTATION_STATUS_META[field.value]?.label ??
                          "Selecione"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {QUOTATION_STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <CardTitle>Produtos solicitados</CardTitle>
            <CardDescription>
              Adicione os produtos, quantidades e unidades desejadas.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              append({ productId: "", quantity: "1", unit: "un", notes: "" })
            }
          >
            <IconPlus data-icon="inline-start" />
            Adicionar item
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {form.formState.errors.items?.root && (
            <FieldError errors={[form.formState.errors.items.root]} />
          )}

          {fields.map((fieldItem, index) => (
            <div
              key={fieldItem.id}
              className="grid grid-cols-1 gap-3 rounded-lg border p-3 md:grid-cols-12 md:items-start"
            >
              <div className="md:col-span-5">
                <Controller
                  name={`items.${index}.productId`}
                  control={form.control}
                  render={({ field, fieldState }) => {
                    const selectedProduct = productMap.get(field.value);
                    return (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`item-product-${index}`}>
                          Produto
                        </FieldLabel>
                        <Select
                          value={field.value}
                          onValueChange={(value) => field.onChange(value ?? "")}
                        >
                          <SelectTrigger
                            id={`item-product-${index}`}
                            className="w-full"
                            aria-invalid={fieldState.invalid}
                          >
                            <SelectValue>
                              {selectedProduct
                                ? `${selectedProduct.name} (${selectedProduct.categoryName})`
                                : "Selecione um produto"}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {products.map((product) => (
                              <SelectItem key={product.id} value={product.id}>
                                {product.name} ({product.categoryName})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    );
                  }}
                />
              </div>

              <div className="md:col-span-2">
                <Controller
                  name={`items.${index}.quantity`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={`item-qty-${index}`}>
                        Quantidade
                      </FieldLabel>
                      <Input
                        {...field}
                        id={`item-qty-${index}`}
                        inputMode="decimal"
                        placeholder="Ex.: 2,5"
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <div className="md:col-span-2">
                <Controller
                  name={`items.${index}.unit`}
                  control={form.control}
                  render={({ field, fieldState }) => {
                    const selectedUnitLabel =
                      PRODUCT_UNIT_OPTIONS.find(
                        (opt) => opt.value === field.value,
                      )?.label ?? field.value;

                    return (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`item-unit-${index}`}>
                          Unidade
                        </FieldLabel>
                        <Select
                          value={field.value}
                          onValueChange={(value) => {
                            if (value) field.onChange(value);
                          }}
                        >
                          <SelectTrigger
                            id={`item-unit-${index}`}
                            className="w-full"
                            aria-invalid={fieldState.invalid}
                          >
                            <SelectValue>{selectedUnitLabel}</SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {PRODUCT_UNIT_OPTIONS.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                              >
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    );
                  }}
                />
              </div>

              <div className="md:col-span-2">
                <Controller
                  name={`items.${index}.notes`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={`item-notes-${index}`}>
                        Observação
                      </FieldLabel>
                      <Input
                        {...field}
                        id={`item-notes-${index}`}
                        placeholder="Opcional"
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <div className="flex justify-end md:col-span-1 md:pt-6">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => remove(index)}
                  disabled={fields.length <= 1}
                  aria-label="Remover item"
                >
                  <IconTrash />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Fornecedores</CardTitle>
            <CardDescription>
              Selecione os fornecedores que receberão este pedido de orçamento.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {suppliers.length === 0 ? (
              <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4 text-sm">
                <p className="text-muted-foreground">
                  Nenhum fornecedor cadastrado ainda. Você pode salvar o
                  orçamento agora e vincular fornecedores depois.
                </p>
                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    render={<Link href={ROUTES.suppliers.list} />}
                  >
                    Cadastrar fornecedores
                  </Button>
                </div>
              </div>
            ) : (
              <Controller
                name="supplierIds"
                control={form.control}
                render={({ field, fieldState }) => (
                  <FieldGroup>
                    <div className="grid max-h-72 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                      {suppliers.map((sup) => {
                        const checked = field.value.includes(sup.id);
                        return (
                          <label
                            key={sup.id}
                            className="flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                          >
                            <Checkbox
                              checked={checked}
                              onCheckedChange={(nextChecked) => {
                                const updated = nextChecked
                                  ? [...field.value, sup.id]
                                  : field.value.filter((id) => id !== sup.id);
                                field.onChange(updated);
                              }}
                              className="mt-0.5"
                            />
                            <div className="flex min-w-0 flex-col">
                              <span className="truncate text-sm font-medium text-foreground">
                                {sup.name}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {formatPhoneBR(sup.phone)}
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                    <FieldDescription>
                      {field.value.length}{" "}
                      {field.value.length === 1
                        ? "fornecedor selecionado"
                        : "fornecedores selecionados"}
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </FieldGroup>
                )}
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Prévia da mensagem</CardTitle>
            <CardDescription>
              Texto formatado automaticamente para envio no WhatsApp.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="max-h-72 overflow-y-auto rounded-lg border bg-muted/40 p-3 font-sans text-xs whitespace-pre-wrap text-foreground">
              {previewMessage}
            </pre>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={form.formState.isSubmitting}
          >
            Cancelar
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            nativeButton={false}
            render={<Link href={ROUTES.quotations.list} />}
          >
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Spinner data-icon="inline-start" />}
          {mode === "edit" ? "Salvar alterações" : "Criar orçamento"}
        </Button>
      </div>
    </form>
  );
}

export type QuotationStatus = "draft" | "open" | "done" | "canceled";
export type ProductUnit = "ml" | "l" | "g" | "kg" | "un";

export const QUOTATION_STATUS_META: Record<
  QuotationStatus,
  {
    label: string;
    variant: "default" | "secondary" | "outline" | "destructive";
  }
> = {
  draft: { label: "Rascunho", variant: "secondary" },
  open: { label: "Em aberto", variant: "default" },
  done: { label: "Concluído", variant: "outline" },
  canceled: { label: "Cancelado", variant: "destructive" },
};

export const QUOTATION_STATUS_OPTIONS: {
  value: QuotationStatus;
  label: string;
}[] = [
  { value: "draft", label: QUOTATION_STATUS_META.draft.label },
  { value: "open", label: QUOTATION_STATUS_META.open.label },
  { value: "done", label: QUOTATION_STATUS_META.done.label },
  { value: "canceled", label: QUOTATION_STATUS_META.canceled.label },
];

export const PRODUCT_UNIT_OPTIONS: { value: ProductUnit; label: string }[] = [
  { value: "un", label: "Unidade (un)" },
  { value: "kg", label: "Quilograma (kg)" },
  { value: "g", label: "Grama (g)" },
  { value: "l", label: "Litro (l)" },
  { value: "ml", label: "Mililitro (ml)" },
];

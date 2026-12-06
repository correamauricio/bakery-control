import { formatQuantity } from "@/lib/formatters";

export interface QuotationMessageItem {
  productName: string;
  quantity: string | number;
  unit: string;
  notes?: string | null;
}

export interface BuildQuotationMessageInput {
  organizationName?: string | null;
  title: string;
  items: QuotationMessageItem[];
}

/**
 * Formats a quotation request into a structured message ready for WhatsApp.
 */
export function buildQuotationWhatsAppMessage({
  organizationName,
  title,
  items,
}: BuildQuotationMessageInput): string {
  const orgSuffix = organizationName ? ` para *${organizationName}*` : "";
  const header = `Olá! Gostaria de solicitar um orçamento${orgSuffix}.`;
  const titleLine = `*Cotação:* ${title.trim() || "Pedido de orçamento"}`;

  const lines = items.map((item, index) => {
    const qty = formatQuantity(item.quantity);
    const notesText = item.notes?.trim() ? ` _(${item.notes.trim()})_` : "";
    return `${index + 1}. *${item.productName}* — ${qty} ${item.unit}${notesText}`;
  });

  const body =
    lines.length > 0 ? lines.join("\n") : "_(Nenhum item adicionado)_";

  return [
    header,
    titleLine,
    "",
    "*Itens solicitados:*",
    body,
    "",
    "Aguardo retorno com valores, disponibilidade e prazo de entrega. Obrigado!",
  ].join("\n");
}

import { z } from "zod";

export const quotationStatusValues = [
  "draft",
  "open",
  "done",
  "canceled",
] as const;

export const productUnitValues = ["ml", "l", "g", "kg", "un"] as const;

export const quotationIdSchema = z.object({
  id: z.uuid("ID de orçamento inválido."),
});

export const listQuotationsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(quotationStatusValues).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const quotationItemSchema = z.object({
  productId: z.uuid("Selecione um produto."),
  quantity: z
    .string()
    .trim()
    .refine((value) => {
      const normalized = Number(value.replace(",", "."));
      return Number.isFinite(normalized) && normalized > 0 && normalized <= 999999;
    }, "Informe uma quantidade maior que zero."),
  unit: z.enum(productUnitValues, {
    error: "Selecione uma unidade.",
  }),
  notes: z
    .string()
    .trim()
    .max(300, "Máximo de 300 caracteres.")
    .optional(),
});

export const createQuotationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "O título deve ter pelo menos 3 caracteres.")
    .max(150, "O título deve ter no máximo 150 caracteres."),
  status: z.enum(quotationStatusValues),
  items: z
    .array(quotationItemSchema)
    .min(1, "Adicione ao menos um produto ao orçamento."),
  supplierIds: z.array(z.uuid("Fornecedor inválido.")),
});

export const updateQuotationSchema = createQuotationSchema.extend({
  id: z.uuid("ID de orçamento inválido."),
});

export const updateQuotationStatusSchema = z.object({
  id: z.uuid("ID de orçamento inválido."),
  status: z.enum(quotationStatusValues),
});

export const toggleSupplierSentSchema = z.object({
  quotationId: z.uuid("ID de orçamento inválido."),
  supplierId: z.uuid("ID de fornecedor inválido."),
  sent: z.boolean(),
});

/**
 * Converts a validated Brazilian/ISO numeric string (e.g. "2,5") to a Postgres numeric(10,3) string.
 */
export function normalizeQuantityForDb(raw: string): string {
  return Number(raw.trim().replace(",", ".")).toFixed(3);
}

export type QuotationIdInput = z.infer<typeof quotationIdSchema>;
export type ListQuotationsQueryInput = z.input<
  typeof listQuotationsQuerySchema
>;
export type ListQuotationsQuery = z.infer<typeof listQuotationsQuerySchema>;
export type QuotationItemInput = z.infer<typeof quotationItemSchema>;
export type CreateQuotationInput = z.infer<typeof createQuotationSchema>;
export type UpdateQuotationInput = z.infer<typeof updateQuotationSchema>;
export type UpdateQuotationStatusInput = z.infer<
  typeof updateQuotationStatusSchema
>;
export type ToggleSupplierSentInput = z.infer<typeof toggleSupplierSentSchema>;

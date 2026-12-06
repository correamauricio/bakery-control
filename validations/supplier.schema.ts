import { z } from "zod";
import { normalizePhoneDigits } from "@/lib/formatters";

export const supplierIdSchema = z.object({
  id: z.uuid("ID de fornecedor inválido."),
});

export const listSuppliersQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

const phoneFieldSchema = z
  .string()
  .trim()
  .max(20, "O telefone deve ter no máximo 20 caracteres.")
  .refine((value) => {
    const digits = normalizePhoneDigits(value);
    return digits.length >= 10 && digits.length <= 13;
  }, "Informe um telefone válido com DDD (10 a 13 dígitos).");

export const createSupplierSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome do fornecedor deve ter pelo menos 2 caracteres.")
    .max(120, "O nome do fornecedor deve ter no máximo 120 caracteres."),
  phone: phoneFieldSchema,
});

export const updateSupplierSchema = createSupplierSchema.extend({
  id: z.uuid("ID de fornecedor inválido."),
});

export type SupplierIdInput = z.infer<typeof supplierIdSchema>;
export type ListSuppliersQueryInput = z.input<typeof listSuppliersQuerySchema>;
export type ListSuppliersQuery = z.infer<typeof listSuppliersQuerySchema>;
export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;

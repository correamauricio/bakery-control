import { z } from "zod";

export const productIdSchema = z.object({
  id: z.uuid("ID de produto inválido."),
});

export const categoryIdSchema = z.object({
  id: z.uuid("ID de categoria inválido."),
});

export const listProductsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  categoryId: z.uuid("ID de categoria inválido.").optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const createProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome do produto deve ter pelo menos 2 caracteres.")
    .max(120, "O nome do produto deve ter no máximo 120 caracteres."),
  categoryId: z.uuid("Selecione uma categoria válida."),
});

export const updateProductSchema = createProductSchema.extend({
  id: z.uuid("ID de produto inválido."),
});

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome da categoria deve ter pelo menos 2 caracteres.")
    .max(60, "O nome da categoria deve ter no máximo 60 caracteres."),
});

export const updateCategorySchema = createCategorySchema.extend({
  id: z.uuid("ID de categoria inválido."),
});

export type ProductIdInput = z.infer<typeof productIdSchema>;
export type CategoryIdInput = z.infer<typeof categoryIdSchema>;
export type ListProductsQueryInput = z.input<typeof listProductsQuerySchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

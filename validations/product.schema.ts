import { z } from "zod";

export const productIdSchema = z.object({
  id: z.uuid("ID de produto inválido."),
});

export const listProductsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  categoryId: z.uuid("ID de categoria inválido.").optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type ProductIdInput = z.infer<typeof productIdSchema>;
export type ListProductsQueryInput = z.input<typeof listProductsQuerySchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;

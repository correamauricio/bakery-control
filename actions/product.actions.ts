"use server";

import { getSession } from "@/lib/auth/session";
import {
  getProductById,
  listProductCategories,
  listProducts,
  type PaginatedProducts,
  type ProductCategoryOption,
  type ProductListItem,
} from "@/services/product.service";
import {
  listProductsQuerySchema,
  productIdSchema,
  type ListProductsQueryInput,
} from "@/validations/product.schema";

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

async function getAuthorizedContext(): Promise<
  ActionResult<{ userId: string; organizationId: string }>
> {
  const session = await getSession();

  if (!session?.user) {
    return { success: false, error: "Não autenticado." };
  }

  const organizationId = session.session.activeOrganizationId;
  if (!organizationId) {
    return {
      success: false,
      error: "Nenhuma organização ativa selecionada.",
    };
  }

  return {
    success: true,
    data: { userId: session.user.id, organizationId },
  };
}

/**
 * Server Action to list products for the active organization.
 */
export async function getProductsAction(
  input: ListProductsQueryInput = {},
): Promise<ActionResult<PaginatedProducts>> {
  const authContext = await getAuthorizedContext();
  if (!authContext.success) {
    return authContext;
  }

  const parsed = listProductsQuerySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Parâmetros de busca inválidos.",
    };
  }

  const data = await listProducts(authContext.data.organizationId, parsed.data);
  return { success: true, data };
}

/**
 * Server Action to fetch a single product by ID for the active organization.
 */
export async function getProductByIdAction(
  id: string,
): Promise<ActionResult<ProductListItem>> {
  const authContext = await getAuthorizedContext();
  if (!authContext.success) {
    return authContext;
  }

  const parsed = productIdSchema.safeParse({ id });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "ID de produto inválido.",
    };
  }

  const item = await getProductById(
    authContext.data.organizationId,
    parsed.data.id,
  );

  if (!item) {
    return { success: false, error: "Produto não encontrado." };
  }

  return { success: true, data: item };
}

/**
 * Server Action to list product categories for the active organization.
 */
export async function getProductCategoriesAction(): Promise<
  ActionResult<ProductCategoryOption[]>
> {
  const authContext = await getAuthorizedContext();
  if (!authContext.success) {
    return authContext;
  }

  const categories = await listProductCategories(
    authContext.data.organizationId,
  );
  return { success: true, data: categories };
}

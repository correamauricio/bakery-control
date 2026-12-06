"use server";

import { revalidatePath } from "next/cache";
import { ROUTES } from "@/constants/routes";
import { getAuthorizedOrgContext } from "@/lib/auth/session";
import { getPostgresErrorCode, PG_ERROR_CODES } from "@/lib/db-errors";
import {
  CategoryNotFoundError,
  createProduct,
  createProductCategory,
  deleteProduct,
  deleteProductCategory,
  getProductById,
  listProductCategories,
  listProductCategoriesWithCount,
  listProducts,
  updateProduct,
  updateProductCategory,
  type PaginatedProducts,
  type ProductCategoryOption,
  type ProductCategoryWithCount,
  type ProductListItem,
} from "@/services/product.service";
import type { ActionResult } from "@/types/actions";
import {
  categoryIdSchema,
  createCategorySchema,
  createProductSchema,
  listProductsQuerySchema,
  productIdSchema,
  updateCategorySchema,
  updateProductSchema,
  type CreateCategoryInput,
  type CreateProductInput,
  type ListProductsQueryInput,
  type UpdateCategoryInput,
  type UpdateProductInput,
} from "@/validations/product.schema";

function revalidateProductsViews() {
  revalidatePath(ROUTES.products.list);
  revalidatePath(ROUTES.home);
}

function mapProductMutationError(
  error: unknown,
  entity: "product" | "category",
): string {
  if (error instanceof CategoryNotFoundError) {
    return error.message;
  }

  const pgCode = getPostgresErrorCode(error);
  if (pgCode === PG_ERROR_CODES.UNIQUE_VIOLATION) {
    return entity === "category"
      ? "Já existe uma categoria com esse nome."
      : "Já existe um produto com esses dados.";
  }

  if (pgCode === PG_ERROR_CODES.FOREIGN_KEY_VIOLATION) {
    return entity === "category"
      ? "Esta categoria possui produtos vinculados e não pode ser excluída."
      : "Este produto está vinculado a um orçamento e não pode ser excluído.";
  }

  return "Não foi possível concluir a operação. Tente novamente.";
}

/**
 * Server Action to list products for the active organization.
 */
export async function getProductsAction(
  input: ListProductsQueryInput = {},
): Promise<ActionResult<PaginatedProducts>> {
  const authContext = await getAuthorizedOrgContext();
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
  const authContext = await getAuthorizedOrgContext();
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
  const authContext = await getAuthorizedOrgContext();
  if (!authContext.success) {
    return authContext;
  }

  const categories = await listProductCategories(
    authContext.data.organizationId,
  );
  return { success: true, data: categories };
}

/**
 * Server Action to list product categories with product counts for the active organization.
 */
export async function getProductCategoriesWithCountAction(): Promise<
  ActionResult<ProductCategoryWithCount[]>
> {
  const authContext = await getAuthorizedOrgContext();
  if (!authContext.success) {
    return authContext;
  }

  const categories = await listProductCategoriesWithCount(
    authContext.data.organizationId,
  );
  return { success: true, data: categories };
}

/**
 * Server Action to create a product in the active organization.
 */
export async function createProductAction(
  input: CreateProductInput,
): Promise<ActionResult<ProductListItem>> {
  const authContext = await getAuthorizedOrgContext(true);
  if (!authContext.success) {
    return authContext;
  }

  const parsed = createProductSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Dados do produto inválidos.",
    };
  }

  try {
    const item = await createProduct(
      authContext.data.organizationId,
      authContext.data.userId,
      parsed.data,
    );
    revalidateProductsViews();
    return { success: true, data: item };
  } catch (error) {
    return {
      success: false,
      error: mapProductMutationError(error, "product"),
    };
  }
}

/**
 * Server Action to update a product in the active organization.
 */
export async function updateProductAction(
  input: UpdateProductInput,
): Promise<ActionResult<ProductListItem>> {
  const authContext = await getAuthorizedOrgContext(true);
  if (!authContext.success) {
    return authContext;
  }

  const parsed = updateProductSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Dados do produto inválidos.",
    };
  }

  try {
    const item = await updateProduct(
      authContext.data.organizationId,
      parsed.data,
    );
    if (!item) {
      return { success: false, error: "Produto não encontrado." };
    }

    revalidateProductsViews();
    return { success: true, data: item };
  } catch (error) {
    return {
      success: false,
      error: mapProductMutationError(error, "product"),
    };
  }
}

/**
 * Server Action to delete a product in the active organization.
 */
export async function deleteProductAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const authContext = await getAuthorizedOrgContext(true);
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

  try {
    const deleted = await deleteProduct(
      authContext.data.organizationId,
      parsed.data.id,
    );
    if (!deleted) {
      return { success: false, error: "Produto não encontrado." };
    }

    revalidateProductsViews();
    return { success: true, data: { id: parsed.data.id } };
  } catch (error) {
    return {
      success: false,
      error: mapProductMutationError(error, "product"),
    };
  }
}

/**
 * Server Action to create a product category in the active organization.
 */
export async function createCategoryAction(
  input: CreateCategoryInput,
): Promise<ActionResult<ProductCategoryOption>> {
  const authContext = await getAuthorizedOrgContext(true);
  if (!authContext.success) {
    return authContext;
  }

  const parsed = createCategorySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Nome de categoria inválido.",
    };
  }

  try {
    const category = await createProductCategory(
      authContext.data.organizationId,
      authContext.data.userId,
      parsed.data.name,
    );
    revalidateProductsViews();
    return { success: true, data: category };
  } catch (error) {
    return {
      success: false,
      error: mapProductMutationError(error, "category"),
    };
  }
}

/**
 * Server Action to rename a product category in the active organization.
 */
export async function updateCategoryAction(
  input: UpdateCategoryInput,
): Promise<ActionResult<ProductCategoryOption>> {
  const authContext = await getAuthorizedOrgContext(true);
  if (!authContext.success) {
    return authContext;
  }

  const parsed = updateCategorySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Dados da categoria inválidos.",
    };
  }

  try {
    const category = await updateProductCategory(
      authContext.data.organizationId,
      parsed.data.id,
      parsed.data.name,
    );
    if (!category) {
      return { success: false, error: "Categoria não encontrada." };
    }

    revalidateProductsViews();
    return { success: true, data: category };
  } catch (error) {
    return {
      success: false,
      error: mapProductMutationError(error, "category"),
    };
  }
}

/**
 * Server Action to delete a product category in the active organization.
 */
export async function deleteCategoryAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const authContext = await getAuthorizedOrgContext(true);
  if (!authContext.success) {
    return authContext;
  }

  const parsed = categoryIdSchema.safeParse({ id });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "ID de categoria inválido.",
    };
  }

  try {
    const deleted = await deleteProductCategory(
      authContext.data.organizationId,
      parsed.data.id,
    );
    if (!deleted) {
      return { success: false, error: "Categoria não encontrada." };
    }

    revalidateProductsViews();
    return { success: true, data: { id: parsed.data.id } };
  } catch (error) {
    return {
      success: false,
      error: mapProductMutationError(error, "category"),
    };
  }
}

import "server-only";

import { and, asc, count, desc, eq, ilike, type SQL } from "drizzle-orm";
import { db } from "@/db/drizzle";
import { product, productCategory } from "@/db/schema";
import type {
  CreateProductInput,
  ListProductsQuery,
  UpdateProductInput,
} from "@/validations/product.schema";

export interface ProductListItem {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  organizationId: string;
  userId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedProducts {
  items: ProductListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ProductCategoryOption {
  id: string;
  name: string;
}

export interface ProductOption {
  id: string;
  name: string;
  categoryName: string;
}

export interface ProductCategoryWithCount extends ProductCategoryOption {
  productCount: number;
}

export class CategoryNotFoundError extends Error {
  constructor() {
    super("Categoria não encontrada para esta organização.");
    this.name = "CategoryNotFoundError";
  }
}

const productSelectFields = {
  id: product.id,
  name: product.name,
  categoryId: product.categoryId,
  categoryName: productCategory.name,
  organizationId: product.organizationId,
  userId: product.userId,
  createdAt: product.createdAt,
  updatedAt: product.updatedAt,
};

async function ensureCategoryBelongsToOrg(
  organizationId: string,
  categoryId: string,
): Promise<void> {
  const [category] = await db
    .select({ id: productCategory.id })
    .from(productCategory)
    .where(
      and(
        eq(productCategory.id, categoryId),
        eq(productCategory.organizationId, organizationId),
      ),
    )
    .limit(1);

  if (!category) {
    throw new CategoryNotFoundError();
  }
}

/**
 * Lists products for an organization with optional search, category filter, and pagination.
 */
export async function listProducts(
  organizationId: string,
  query: ListProductsQuery,
): Promise<PaginatedProducts> {
  const { search, categoryId, page, pageSize } = query;
  const conditions: SQL[] = [eq(product.organizationId, organizationId)];

  if (search) {
    conditions.push(ilike(product.name, `%${search}%`));
  }

  if (categoryId) {
    conditions.push(eq(product.categoryId, categoryId));
  }

  const whereClause = and(...conditions);
  const offset = (page - 1) * pageSize;

  const [items, [{ total }]] = await Promise.all([
    db
      .select(productSelectFields)
      .from(product)
      .innerJoin(productCategory, eq(product.categoryId, productCategory.id))
      .where(whereClause)
      .orderBy(desc(product.createdAt))
      .limit(pageSize)
      .offset(offset),
    db.select({ total: count() }).from(product).where(whereClause),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

/**
 * Fetches a single product by ID scoped to the given organization.
 */
export async function getProductById(
  organizationId: string,
  id: string,
): Promise<ProductListItem | null> {
  const [item] = await db
    .select(productSelectFields)
    .from(product)
    .innerJoin(productCategory, eq(product.categoryId, productCategory.id))
    .where(
      and(eq(product.id, id), eq(product.organizationId, organizationId)),
    )
    .limit(1);

  return item ?? null;
}

/**
 * Creates a product inside the organization after validating category ownership.
 */
export async function createProduct(
  organizationId: string,
  userId: string,
  input: CreateProductInput,
): Promise<ProductListItem> {
  await ensureCategoryBelongsToOrg(organizationId, input.categoryId);

  const [created] = await db
    .insert(product)
    .values({
      organizationId,
      userId,
      name: input.name,
      categoryId: input.categoryId,
    })
    .returning({ id: product.id });

  const item = await getProductById(organizationId, created.id);
  if (!item) {
    throw new Error("Erro ao carregar produto recém-criado.");
  }

  return item;
}

/**
 * Updates a product scoped to the organization after validating category ownership.
 */
export async function updateProduct(
  organizationId: string,
  input: UpdateProductInput,
): Promise<ProductListItem | null> {
  await ensureCategoryBelongsToOrg(organizationId, input.categoryId);

  const [updated] = await db
    .update(product)
    .set({
      name: input.name,
      categoryId: input.categoryId,
    })
    .where(
      and(
        eq(product.id, input.id),
        eq(product.organizationId, organizationId),
      ),
    )
    .returning({ id: product.id });

  if (!updated) {
    return null;
  }

  return getProductById(organizationId, updated.id);
}

/**
 * Deletes a product scoped to the organization.
 */
export async function deleteProduct(
  organizationId: string,
  id: string,
): Promise<boolean> {
  const [deleted] = await db
    .delete(product)
    .where(
      and(eq(product.id, id), eq(product.organizationId, organizationId)),
    )
    .returning({ id: product.id });

  return Boolean(deleted);
}

/**
 * Lists all products for an organization ordered alphabetically by name.
 */
export async function listAllProducts(
  organizationId: string,
): Promise<ProductOption[]> {
  return db
    .select({
      id: product.id,
      name: product.name,
      categoryName: productCategory.name,
    })
    .from(product)
    .innerJoin(productCategory, eq(product.categoryId, productCategory.id))
    .where(eq(product.organizationId, organizationId))
    .orderBy(asc(product.name));
}

/**
 * Lists product categories for an organization, ordered alphabetically.
 */
export async function listProductCategories(
  organizationId: string,
): Promise<ProductCategoryOption[]> {
  return db
    .select({
      id: productCategory.id,
      name: productCategory.name,
    })
    .from(productCategory)
    .where(eq(productCategory.organizationId, organizationId))
    .orderBy(asc(productCategory.name));
}

/**
 * Lists product categories with product counts for an organization.
 */
export async function listProductCategoriesWithCount(
  organizationId: string,
): Promise<ProductCategoryWithCount[]> {
  const rows = await db
    .select({
      id: productCategory.id,
      name: productCategory.name,
      productCount: count(product.id),
    })
    .from(productCategory)
    .leftJoin(
      product,
      and(
        eq(product.categoryId, productCategory.id),
        eq(product.organizationId, organizationId),
      ),
    )
    .where(eq(productCategory.organizationId, organizationId))
    .groupBy(productCategory.id, productCategory.name)
    .orderBy(asc(productCategory.name));

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    productCount: Number(row.productCount),
  }));
}

/**
 * Creates a product category scoped to the organization.
 */
export async function createProductCategory(
  organizationId: string,
  userId: string,
  name: string,
): Promise<ProductCategoryOption> {
  const [created] = await db
    .insert(productCategory)
    .values({
      organizationId,
      userId,
      name,
    })
    .returning({
      id: productCategory.id,
      name: productCategory.name,
    });

  return created;
}

/**
 * Updates a product category name scoped to the organization.
 */
export async function updateProductCategory(
  organizationId: string,
  id: string,
  name: string,
): Promise<ProductCategoryOption | null> {
  const [updated] = await db
    .update(productCategory)
    .set({ name })
    .where(
      and(
        eq(productCategory.id, id),
        eq(productCategory.organizationId, organizationId),
      ),
    )
    .returning({
      id: productCategory.id,
      name: productCategory.name,
    });

  return updated ?? null;
}

/**
 * Deletes a product category scoped to the organization.
 */
export async function deleteProductCategory(
  organizationId: string,
  id: string,
): Promise<boolean> {
  const [deleted] = await db
    .delete(productCategory)
    .where(
      and(
        eq(productCategory.id, id),
        eq(productCategory.organizationId, organizationId),
      ),
    )
    .returning({ id: productCategory.id });

  return Boolean(deleted);
}

import "server-only";

import { and, asc, count, desc, eq, ilike, type SQL } from "drizzle-orm";
import { db } from "@/db/drizzle";
import { product, productCategory } from "@/db/schema";
import type { ListProductsQuery } from "@/validations/product.schema";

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

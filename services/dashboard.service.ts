import "server-only";

import { and, asc, count, desc, eq } from "drizzle-orm";
import type { QuotationStatus } from "@/constants/quotation";
import { db } from "@/db/drizzle";
import {
  product,
  productCategory,
  quotation,
  supplier,
} from "@/db/schema";

export interface DashboardCategoryPoint {
  category: string;
  count: number;
}

export interface DashboardRecentQuotation {
  id: string;
  title: string;
  status: QuotationStatus;
  createdAt: Date;
}

export interface DashboardData {
  totalProducts: number;
  totalCategories: number;
  totalSuppliers: number;
  totalQuotations: number;
  openQuotations: number;
  doneQuotations: number;
  productsByCategory: DashboardCategoryPoint[];
  recentQuotations: DashboardRecentQuotation[];
}

/**
 * Loads aggregated KPIs, category distribution, and recent quotations for an organization.
 */
export async function getDashboardData(
  organizationId: string,
): Promise<DashboardData> {
  const [
    [{ totalProducts }],
    [{ totalCategories }],
    [{ totalSuppliers }],
    [{ totalQuotations }],
    [{ openQuotations }],
    [{ doneQuotations }],
    categoryRows,
    recentQuotations,
  ] = await Promise.all([
    db
      .select({ totalProducts: count() })
      .from(product)
      .where(eq(product.organizationId, organizationId)),
    db
      .select({ totalCategories: count() })
      .from(productCategory)
      .where(eq(productCategory.organizationId, organizationId)),
    db
      .select({ totalSuppliers: count() })
      .from(supplier)
      .where(eq(supplier.organizationId, organizationId)),
    db
      .select({ totalQuotations: count() })
      .from(quotation)
      .where(eq(quotation.organizationId, organizationId)),
    db
      .select({ openQuotations: count() })
      .from(quotation)
      .where(
        and(
          eq(quotation.organizationId, organizationId),
          eq(quotation.status, "open"),
        ),
      ),
    db
      .select({ doneQuotations: count() })
      .from(quotation)
      .where(
        and(
          eq(quotation.organizationId, organizationId),
          eq(quotation.status, "done"),
        ),
      ),
    db
      .select({
        category: productCategory.name,
        count: count(product.id),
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
      .orderBy(desc(count(product.id)), asc(productCategory.name))
      .limit(8),
    db
      .select({
        id: quotation.id,
        title: quotation.title,
        status: quotation.status,
        createdAt: quotation.createdAt,
      })
      .from(quotation)
      .where(eq(quotation.organizationId, organizationId))
      .orderBy(desc(quotation.createdAt))
      .limit(5),
  ]);

  return {
    totalProducts,
    totalCategories,
    totalSuppliers,
    totalQuotations,
    openQuotations,
    doneQuotations,
    productsByCategory: categoryRows.map((row) => ({
      category: row.category,
      count: Number(row.count),
    })),
    recentQuotations,
  };
}

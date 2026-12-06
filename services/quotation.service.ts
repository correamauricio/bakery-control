import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  inArray,
  notInArray,
  sql,
  type SQL,
} from "drizzle-orm";
import type { ProductUnit, QuotationStatus } from "@/constants/quotation";
import { db } from "@/db/drizzle";
import {
  organization,
  product,
  productCategory,
  quotation,
  quotationSupplierRequest,
  requestedItem,
  supplier,
} from "@/db/schema";
import {
  normalizeQuantityForDb,
  type CreateQuotationInput,
  type ListQuotationsQuery,
  type UpdateQuotationInput,
} from "@/validations/quotation.schema";

export interface QuotationListItem {
  id: string;
  title: string;
  status: QuotationStatus;
  itemCount: number;
  supplierCount: number;
  sentCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedQuotations {
  items: QuotationListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface QuotationItemDetail {
  id: string;
  productId: string;
  productName: string;
  categoryName: string;
  quantity: string;
  unit: ProductUnit;
  notes: string | null;
}

export interface QuotationSupplierRequestDetail {
  id: string;
  supplierId: string;
  supplierName: string;
  supplierPhone: string;
  sent: boolean;
  sentAt: Date | null;
}

export interface QuotationDetail {
  id: string;
  title: string;
  status: QuotationStatus;
  organizationName: string;
  createdAt: Date;
  updatedAt: Date;
  items: QuotationItemDetail[];
  supplierRequests: QuotationSupplierRequestDetail[];
}

export class InvalidQuotationReferenceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidQuotationReferenceError";
  }
}

type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function assertValidReferences(
  tx: DbTransaction,
  organizationId: string,
  productIds: string[],
  supplierIds: string[],
): Promise<void> {
  const uniqueProductIds = Array.from(new Set(productIds));
  if (uniqueProductIds.length > 0) {
    const validProducts = await tx
      .select({ id: product.id })
      .from(product)
      .where(
        and(
          eq(product.organizationId, organizationId),
          inArray(product.id, uniqueProductIds),
        ),
      );

    if (validProducts.length !== uniqueProductIds.length) {
      throw new InvalidQuotationReferenceError(
        "Um ou mais produtos selecionados não pertencem a esta organização.",
      );
    }
  }

  const uniqueSupplierIds = Array.from(new Set(supplierIds));
  if (uniqueSupplierIds.length > 0) {
    const validSuppliers = await tx
      .select({ id: supplier.id })
      .from(supplier)
      .where(
        and(
          eq(supplier.organizationId, organizationId),
          inArray(supplier.id, uniqueSupplierIds),
        ),
      );

    if (validSuppliers.length !== uniqueSupplierIds.length) {
      throw new InvalidQuotationReferenceError(
        "Um ou mais fornecedores selecionados não pertencem a esta organização.",
      );
    }
  }
}

/**
 * Lists quotations for an organization with optional search, status filter, and pagination.
 */
export async function listQuotations(
  organizationId: string,
  query: ListQuotationsQuery,
): Promise<PaginatedQuotations> {
  const { search, status, page, pageSize } = query;
  const conditions: SQL[] = [eq(quotation.organizationId, organizationId)];

  if (search) {
    conditions.push(ilike(quotation.title, `%${search}%`));
  }

  if (status) {
    conditions.push(eq(quotation.status, status));
  }

  const whereClause = and(...conditions);
  const offset = (page - 1) * pageSize;

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: quotation.id,
        title: quotation.title,
        status: quotation.status,
        createdAt: quotation.createdAt,
        updatedAt: quotation.updatedAt,
      })
      .from(quotation)
      .where(whereClause)
      .orderBy(desc(quotation.createdAt))
      .limit(pageSize)
      .offset(offset),
    db.select({ total: count() }).from(quotation).where(whereClause),
  ]);

  if (rows.length === 0) {
    return {
      items: [],
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }

  const quotationIds = rows.map((row) => row.id);

  const [itemCounts, supplierCounts] = await Promise.all([
    db
      .select({
        quotationId: requestedItem.quotationId,
        count: count(requestedItem.id),
      })
      .from(requestedItem)
      .where(inArray(requestedItem.quotationId, quotationIds))
      .groupBy(requestedItem.quotationId),
    db
      .select({
        quotationId: quotationSupplierRequest.quotationId,
        total: count(quotationSupplierRequest.id),
        sentCount: sql<number>`count(*) filter (where ${quotationSupplierRequest.sent} = true)`,
      })
      .from(quotationSupplierRequest)
      .where(inArray(quotationSupplierRequest.quotationId, quotationIds))
      .groupBy(quotationSupplierRequest.quotationId),
  ]);

  const itemCountMap = new Map(
    itemCounts.map((row) => [row.quotationId, Number(row.count)]),
  );
  const supplierCountMap = new Map(
    supplierCounts.map((row) => [
      row.quotationId,
      { total: Number(row.total), sentCount: Number(row.sentCount) },
    ]),
  );

  const items: QuotationListItem[] = rows.map((row) => {
    const supplierSummary = supplierCountMap.get(row.id) ?? {
      total: 0,
      sentCount: 0,
    };

    return {
      id: row.id,
      title: row.title,
      status: row.status,
      itemCount: itemCountMap.get(row.id) ?? 0,
      supplierCount: supplierSummary.total,
      sentCount: supplierSummary.sentCount,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  });

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

/**
 * Fetches full quotation details scoped to the organization.
 */
export async function getQuotationById(
  organizationId: string,
  id: string,
): Promise<QuotationDetail | null> {
  const [header] = await db
    .select({
      id: quotation.id,
      title: quotation.title,
      status: quotation.status,
      organizationName: organization.name,
      createdAt: quotation.createdAt,
      updatedAt: quotation.updatedAt,
    })
    .from(quotation)
    .innerJoin(organization, eq(quotation.organizationId, organization.id))
    .where(
      and(eq(quotation.id, id), eq(quotation.organizationId, organizationId)),
    )
    .limit(1);

  if (!header) {
    return null;
  }

  const [items, supplierRequests] = await Promise.all([
    db
      .select({
        id: requestedItem.id,
        productId: requestedItem.productId,
        productName: product.name,
        categoryName: productCategory.name,
        quantity: requestedItem.quantity,
        unit: requestedItem.unit,
        notes: requestedItem.notes,
      })
      .from(requestedItem)
      .innerJoin(product, eq(requestedItem.productId, product.id))
      .innerJoin(productCategory, eq(product.categoryId, productCategory.id))
      .where(eq(requestedItem.quotationId, id))
      .orderBy(asc(requestedItem.createdAt)),
    db
      .select({
        id: quotationSupplierRequest.id,
        supplierId: quotationSupplierRequest.supplierId,
        supplierName: supplier.name,
        supplierPhone: supplier.phone,
        sent: quotationSupplierRequest.sent,
        sentAt: quotationSupplierRequest.sentAt,
      })
      .from(quotationSupplierRequest)
      .innerJoin(supplier, eq(quotationSupplierRequest.supplierId, supplier.id))
      .where(eq(quotationSupplierRequest.quotationId, id))
      .orderBy(asc(supplier.name)),
  ]);

  return {
    ...header,
    items,
    supplierRequests,
  };
}

/**
 * Creates a quotation with its requested items and supplier requests inside a transaction.
 */
export async function createQuotation(
  organizationId: string,
  userId: string,
  input: CreateQuotationInput,
): Promise<{ id: string }> {
  return db.transaction(async (tx) => {
    await assertValidReferences(
      tx,
      organizationId,
      input.items.map((item) => item.productId),
      input.supplierIds,
    );

    const [created] = await tx
      .insert(quotation)
      .values({
        organizationId,
        userId,
        title: input.title,
        status: input.status,
      })
      .returning({ id: quotation.id });

    await tx.insert(requestedItem).values(
      input.items.map((item) => ({
        quotationId: created.id,
        productId: item.productId,
        quantity: normalizeQuantityForDb(item.quantity),
        unit: item.unit,
        notes: item.notes?.trim() ? item.notes.trim() : null,
      })),
    );

    const uniqueSupplierIds = Array.from(new Set(input.supplierIds));
    if (uniqueSupplierIds.length > 0) {
      await tx.insert(quotationSupplierRequest).values(
        uniqueSupplierIds.map((supplierId) => ({
          quotationId: created.id,
          supplierId,
        })),
      );
    }

    return { id: created.id };
  });
}

/**
 * Updates a quotation, replaces its items, and syncs suppliers while preserving `sent` tracking.
 */
export async function updateQuotation(
  organizationId: string,
  input: UpdateQuotationInput,
): Promise<{ id: string } | null> {
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: quotation.id })
      .from(quotation)
      .where(
        and(
          eq(quotation.id, input.id),
          eq(quotation.organizationId, organizationId),
        ),
      )
      .limit(1);

    if (!existing) {
      return null;
    }

    await assertValidReferences(
      tx,
      organizationId,
      input.items.map((item) => item.productId),
      input.supplierIds,
    );

    await tx
      .update(quotation)
      .set({
        title: input.title,
        status: input.status,
      })
      .where(
        and(
          eq(quotation.id, input.id),
          eq(quotation.organizationId, organizationId),
        ),
      );

    await tx
      .delete(requestedItem)
      .where(eq(requestedItem.quotationId, input.id));

    await tx.insert(requestedItem).values(
      input.items.map((item) => ({
        quotationId: input.id,
        productId: item.productId,
        quantity: normalizeQuantityForDb(item.quantity),
        unit: item.unit,
        notes: item.notes?.trim() ? item.notes.trim() : null,
      })),
    );

    const uniqueSupplierIds = Array.from(new Set(input.supplierIds));

    if (uniqueSupplierIds.length === 0) {
      await tx
        .delete(quotationSupplierRequest)
        .where(eq(quotationSupplierRequest.quotationId, input.id));
    } else {
      await tx
        .delete(quotationSupplierRequest)
        .where(
          and(
            eq(quotationSupplierRequest.quotationId, input.id),
            notInArray(quotationSupplierRequest.supplierId, uniqueSupplierIds),
          ),
        );

      const currentRequests = await tx
        .select({ supplierId: quotationSupplierRequest.supplierId })
        .from(quotationSupplierRequest)
        .where(eq(quotationSupplierRequest.quotationId, input.id));

      const existingSupplierSet = new Set(
        currentRequests.map((req) => req.supplierId),
      );

      const newSupplierIds = uniqueSupplierIds.filter(
        (id) => !existingSupplierSet.has(id),
      );

      if (newSupplierIds.length > 0) {
        await tx.insert(quotationSupplierRequest).values(
          newSupplierIds.map((supplierId) => ({
            quotationId: input.id,
            supplierId,
          })),
        );
      }
    }

    return { id: input.id };
  });
}

/**
 * Updates only the status of a quotation scoped to the organization.
 */
export async function updateQuotationStatus(
  organizationId: string,
  id: string,
  status: QuotationStatus,
): Promise<boolean> {
  const [updated] = await db
    .update(quotation)
    .set({ status })
    .where(
      and(eq(quotation.id, id), eq(quotation.organizationId, organizationId)),
    )
    .returning({ id: quotation.id });

  return Boolean(updated);
}

/**
 * Marks a supplier quotation request as sent or pending after checking organization ownership.
 */
export async function markSupplierRequestSent(
  organizationId: string,
  quotationId: string,
  supplierId: string,
  sent: boolean,
): Promise<boolean> {
  const [ownedQuotation] = await db
    .select({ id: quotation.id })
    .from(quotation)
    .where(
      and(
        eq(quotation.id, quotationId),
        eq(quotation.organizationId, organizationId),
      ),
    )
    .limit(1);

  if (!ownedQuotation) {
    return false;
  }

  const [updated] = await db
    .update(quotationSupplierRequest)
    .set({
      sent,
      sentAt: sent ? new Date() : null,
    })
    .where(
      and(
        eq(quotationSupplierRequest.quotationId, quotationId),
        eq(quotationSupplierRequest.supplierId, supplierId),
      ),
    )
    .returning({ id: quotationSupplierRequest.id });

  return Boolean(updated);
}

/**
 * Deletes a quotation scoped to the organization.
 */
export async function deleteQuotation(
  organizationId: string,
  id: string,
): Promise<boolean> {
  const [deleted] = await db
    .delete(quotation)
    .where(
      and(eq(quotation.id, id), eq(quotation.organizationId, organizationId)),
    )
    .returning({ id: quotation.id });

  return Boolean(deleted);
}

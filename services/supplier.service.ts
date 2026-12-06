import "server-only";

import { and, asc, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/db/drizzle";
import { supplier } from "@/db/schema";
import { normalizePhoneDigits } from "@/lib/formatters";
import type {
  CreateSupplierInput,
  ListSuppliersQuery,
  UpdateSupplierInput,
} from "@/validations/supplier.schema";

export interface SupplierListItem {
  id: string;
  name: string;
  phone: string;
  organizationId: string;
  userId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedSuppliers {
  items: SupplierListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface SupplierOption {
  id: string;
  name: string;
  phone: string;
}

const supplierSelectFields = {
  id: supplier.id,
  name: supplier.name,
  phone: supplier.phone,
  organizationId: supplier.organizationId,
  userId: supplier.userId,
  createdAt: supplier.createdAt,
  updatedAt: supplier.updatedAt,
};

/**
 * Lists suppliers for an organization with optional search and pagination.
 */
export async function listSuppliers(
  organizationId: string,
  query: ListSuppliersQuery,
): Promise<PaginatedSuppliers> {
  const { search, page, pageSize } = query;
  const conditions: SQL[] = [eq(supplier.organizationId, organizationId)];

  if (search) {
    const digitSearch = normalizePhoneDigits(search);
    const searchFilter = digitSearch
      ? or(
          ilike(supplier.name, `%${search}%`),
          ilike(supplier.phone, `%${digitSearch}%`),
        )
      : ilike(supplier.name, `%${search}%`);

    if (searchFilter) {
      conditions.push(searchFilter);
    }
  }

  const whereClause = and(...conditions);
  const offset = (page - 1) * pageSize;

  const [items, [{ total }]] = await Promise.all([
    db
      .select(supplierSelectFields)
      .from(supplier)
      .where(whereClause)
      .orderBy(desc(supplier.createdAt))
      .limit(pageSize)
      .offset(offset),
    db.select({ total: count() }).from(supplier).where(whereClause),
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
 * Lists all suppliers for an organization ordered alphabetically by name.
 */
export async function listAllSuppliers(
  organizationId: string,
): Promise<SupplierOption[]> {
  return db
    .select({
      id: supplier.id,
      name: supplier.name,
      phone: supplier.phone,
    })
    .from(supplier)
    .where(eq(supplier.organizationId, organizationId))
    .orderBy(asc(supplier.name));
}

/**
 * Fetches a single supplier by ID scoped to the given organization.
 */
export async function getSupplierById(
  organizationId: string,
  id: string,
): Promise<SupplierListItem | null> {
  const [item] = await db
    .select(supplierSelectFields)
    .from(supplier)
    .where(
      and(eq(supplier.id, id), eq(supplier.organizationId, organizationId)),
    )
    .limit(1);

  return item ?? null;
}

/**
 * Creates a supplier scoped to the given organization with normalized phone digits.
 */
export async function createSupplier(
  organizationId: string,
  userId: string,
  input: CreateSupplierInput,
): Promise<SupplierListItem> {
  const normalizedPhone = normalizePhoneDigits(input.phone);

  const [created] = await db
    .insert(supplier)
    .values({
      organizationId,
      userId,
      name: input.name,
      phone: normalizedPhone,
    })
    .returning(supplierSelectFields);

  return created;
}

/**
 * Updates a supplier scoped to the given organization.
 */
export async function updateSupplier(
  organizationId: string,
  input: UpdateSupplierInput,
): Promise<SupplierListItem | null> {
  const normalizedPhone = normalizePhoneDigits(input.phone);

  const [updated] = await db
    .update(supplier)
    .set({
      name: input.name,
      phone: normalizedPhone,
    })
    .where(
      and(
        eq(supplier.id, input.id),
        eq(supplier.organizationId, organizationId),
      ),
    )
    .returning(supplierSelectFields);

  return updated ?? null;
}

/**
 * Deletes a supplier scoped to the given organization.
 */
export async function deleteSupplier(
  organizationId: string,
  id: string,
): Promise<boolean> {
  const [deleted] = await db
    .delete(supplier)
    .where(
      and(eq(supplier.id, id), eq(supplier.organizationId, organizationId)),
    )
    .returning({ id: supplier.id });

  return Boolean(deleted);
}

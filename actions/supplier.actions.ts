"use server";

import { revalidatePath } from "next/cache";
import { ROUTES } from "@/constants/routes";
import { getAuthorizedOrgContext } from "@/lib/auth/session";
import { getPostgresErrorCode, PG_ERROR_CODES } from "@/lib/db-errors";
import {
  createSupplier,
  deleteSupplier,
  listSuppliers,
  updateSupplier,
  type PaginatedSuppliers,
  type SupplierListItem,
} from "@/services/supplier.service";
import type { ActionResult } from "@/types/actions";
import {
  createSupplierSchema,
  listSuppliersQuerySchema,
  supplierIdSchema,
  updateSupplierSchema,
  type CreateSupplierInput,
  type ListSuppliersQueryInput,
  type UpdateSupplierInput,
} from "@/validations/supplier.schema";

function revalidateSuppliersViews() {
  revalidatePath(ROUTES.suppliers.list);
  revalidatePath(ROUTES.home);
}

function mapSupplierMutationError(error: unknown): string {
  const pgCode = getPostgresErrorCode(error);

  if (pgCode === PG_ERROR_CODES.UNIQUE_VIOLATION) {
    return "Já existe um fornecedor cadastrado com este telefone.";
  }

  if (pgCode === PG_ERROR_CODES.FOREIGN_KEY_VIOLATION) {
    return "Este fornecedor está vinculado a um orçamento e não pode ser excluído.";
  }

  return "Não foi possível concluir a operação. Tente novamente.";
}

/**
 * Server Action to list suppliers for the active organization.
 */
export async function getSuppliersAction(
  input: ListSuppliersQueryInput = {},
): Promise<ActionResult<PaginatedSuppliers>> {
  const authContext = await getAuthorizedOrgContext();
  if (!authContext.success) {
    return authContext;
  }

  const parsed = listSuppliersQuerySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Parâmetros de busca inválidos.",
    };
  }

  const data = await listSuppliers(authContext.data.organizationId, parsed.data);
  return { success: true, data };
}

/**
 * Server Action to create a supplier in the active organization.
 */
export async function createSupplierAction(
  input: CreateSupplierInput,
): Promise<ActionResult<SupplierListItem>> {
  const authContext = await getAuthorizedOrgContext(true);
  if (!authContext.success) {
    return authContext;
  }

  const parsed = createSupplierSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Dados do fornecedor inválidos.",
    };
  }

  try {
    const item = await createSupplier(
      authContext.data.organizationId,
      authContext.data.userId,
      parsed.data,
    );
    revalidateSuppliersViews();
    return { success: true, data: item };
  } catch (error) {
    return {
      success: false,
      error: mapSupplierMutationError(error),
    };
  }
}

/**
 * Server Action to update a supplier in the active organization.
 */
export async function updateSupplierAction(
  input: UpdateSupplierInput,
): Promise<ActionResult<SupplierListItem>> {
  const authContext = await getAuthorizedOrgContext(true);
  if (!authContext.success) {
    return authContext;
  }

  const parsed = updateSupplierSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Dados do fornecedor inválidos.",
    };
  }

  try {
    const item = await updateSupplier(
      authContext.data.organizationId,
      parsed.data,
    );
    if (!item) {
      return { success: false, error: "Fornecedor não encontrado." };
    }

    revalidateSuppliersViews();
    return { success: true, data: item };
  } catch (error) {
    return {
      success: false,
      error: mapSupplierMutationError(error),
    };
  }
}

/**
 * Server Action to delete a supplier in the active organization.
 */
export async function deleteSupplierAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const authContext = await getAuthorizedOrgContext(true);
  if (!authContext.success) {
    return authContext;
  }

  const parsed = supplierIdSchema.safeParse({ id });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "ID de fornecedor inválido.",
    };
  }

  try {
    const deleted = await deleteSupplier(
      authContext.data.organizationId,
      parsed.data.id,
    );
    if (!deleted) {
      return { success: false, error: "Fornecedor não encontrado." };
    }

    revalidateSuppliersViews();
    return { success: true, data: { id: parsed.data.id } };
  } catch (error) {
    return {
      success: false,
      error: mapSupplierMutationError(error),
    };
  }
}

"use server";

import { revalidatePath } from "next/cache";
import { ROUTES } from "@/constants/routes";
import { getAuthorizedOrgContext } from "@/lib/auth/session";
import {
  createQuotation,
  deleteQuotation,
  InvalidQuotationReferenceError,
  listQuotations,
  markSupplierRequestSent,
  updateQuotation,
  updateQuotationStatus,
  type PaginatedQuotations,
} from "@/services/quotation.service";
import type { ActionResult } from "@/types/actions";
import {
  createQuotationSchema,
  listQuotationsQuerySchema,
  quotationIdSchema,
  toggleSupplierSentSchema,
  updateQuotationSchema,
  updateQuotationStatusSchema,
  type CreateQuotationInput,
  type ListQuotationsQueryInput,
  type ToggleSupplierSentInput,
  type UpdateQuotationInput,
  type UpdateQuotationStatusInput,
} from "@/validations/quotation.schema";

function revalidateQuotationViews(id?: string) {
  revalidatePath(ROUTES.quotations.list);
  revalidatePath(ROUTES.home);
  if (id) {
    revalidatePath(ROUTES.quotations.detail(id));
  }
}

function mapQuotationMutationError(error: unknown): string {
  if (error instanceof InvalidQuotationReferenceError) {
    return error.message;
  }

  return "Não foi possível concluir a operação. Tente novamente.";
}

/**
 * Server Action to list quotations for the active organization.
 */
export async function getQuotationsAction(
  input: ListQuotationsQueryInput = {},
): Promise<ActionResult<PaginatedQuotations>> {
  const authContext = await getAuthorizedOrgContext();
  if (!authContext.success) {
    return authContext;
  }

  const parsed = listQuotationsQuerySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Parâmetros de busca inválidos.",
    };
  }

  const data = await listQuotations(
    authContext.data.organizationId,
    parsed.data,
  );
  return { success: true, data };
}

/**
 * Server Action to create a quotation with items and selected suppliers.
 */
export async function createQuotationAction(
  input: CreateQuotationInput,
): Promise<ActionResult<{ id: string }>> {
  const authContext = await getAuthorizedOrgContext(true);
  if (!authContext.success) {
    return authContext;
  }

  const parsed = createQuotationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Dados do orçamento inválidos.",
    };
  }

  try {
    const created = await createQuotation(
      authContext.data.organizationId,
      authContext.data.userId,
      parsed.data,
    );
    revalidateQuotationViews(created.id);
    return { success: true, data: created };
  } catch (error) {
    return {
      success: false,
      error: mapQuotationMutationError(error),
    };
  }
}

/**
 * Server Action to update an existing quotation.
 */
export async function updateQuotationAction(
  input: UpdateQuotationInput,
): Promise<ActionResult<{ id: string }>> {
  const authContext = await getAuthorizedOrgContext(true);
  if (!authContext.success) {
    return authContext;
  }

  const parsed = updateQuotationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Dados do orçamento inválidos.",
    };
  }

  try {
    const updated = await updateQuotation(
      authContext.data.organizationId,
      parsed.data,
    );
    if (!updated) {
      return { success: false, error: "Orçamento não encontrado." };
    }

    revalidateQuotationViews(updated.id);
    return { success: true, data: updated };
  } catch (error) {
    return {
      success: false,
      error: mapQuotationMutationError(error),
    };
  }
}

/**
 * Server Action to update the status of a quotation.
 */
export async function updateQuotationStatusAction(
  input: UpdateQuotationStatusInput,
): Promise<ActionResult<{ id: string }>> {
  const authContext = await getAuthorizedOrgContext(true);
  if (!authContext.success) {
    return authContext;
  }

  const parsed = updateQuotationStatusSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Status inválido.",
    };
  }

  const updated = await updateQuotationStatus(
    authContext.data.organizationId,
    parsed.data.id,
    parsed.data.status,
  );

  if (!updated) {
    return { success: false, error: "Orçamento não encontrado." };
  }

  revalidateQuotationViews(parsed.data.id);
  return { success: true, data: { id: parsed.data.id } };
}

/**
 * Server Action to mark a supplier request as sent or pending.
 */
export async function toggleSupplierSentAction(
  input: ToggleSupplierSentInput,
): Promise<ActionResult<{ supplierId: string; sent: boolean }>> {
  const authContext = await getAuthorizedOrgContext(true);
  if (!authContext.success) {
    return authContext;
  }

  const parsed = toggleSupplierSentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Dados inválidos.",
    };
  }

  const updated = await markSupplierRequestSent(
    authContext.data.organizationId,
    parsed.data.quotationId,
    parsed.data.supplierId,
    parsed.data.sent,
  );

  if (!updated) {
    return {
      success: false,
      error: "Solicitação de orçamento não encontrada.",
    };
  }

  revalidateQuotationViews(parsed.data.quotationId);
  return {
    success: true,
    data: { supplierId: parsed.data.supplierId, sent: parsed.data.sent },
  };
}

/**
 * Server Action to delete a quotation.
 */
export async function deleteQuotationAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const authContext = await getAuthorizedOrgContext(true);
  if (!authContext.success) {
    return authContext;
  }

  const parsed = quotationIdSchema.safeParse({ id });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "ID de orçamento inválido.",
    };
  }

  const deleted = await deleteQuotation(
    authContext.data.organizationId,
    parsed.data.id,
  );
  if (!deleted) {
    return { success: false, error: "Orçamento não encontrado." };
  }

  revalidateQuotationViews(parsed.data.id);
  return { success: true, data: { id: parsed.data.id } };
}

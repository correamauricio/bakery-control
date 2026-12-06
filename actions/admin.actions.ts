"use server";

import { revalidatePath } from "next/cache";
import { ROUTES } from "@/constants/routes";
import { getSession } from "@/lib/auth/session";
import {
  banAdminUser,
  createAdminUser,
  removeAdminUser,
  setAdminUserRole,
  unbanAdminUser,
} from "@/services/admin.service";
import type { ActionResult } from "@/types/actions";
import {
  adminUserIdSchema,
  banUserSchema,
  createAdminUserSchema,
  setUserRoleSchema,
  type BanUserInput,
  type CreateAdminUserInput,
  type SetUserRoleInput,
} from "@/validations/admin.schema";

async function requireAdminContext(): Promise<
  ActionResult<{ adminUserId: string }>
> {
  const session = await getSession(true);

  if (!session?.user) {
    return { success: false, error: "Não autenticado." };
  }

  if (session.user.role !== "admin") {
    return {
      success: false,
      error: "Acesso negado. Permissão de administrador necessária.",
    };
  }

  return { success: true, data: { adminUserId: session.user.id } };
}

function mapAdminError(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Não foi possível concluir a operação administrativa.";
}

/**
 * Server Action to create a new user with a specified role.
 */
export async function createAdminUserAction(
  input: CreateAdminUserInput,
): Promise<ActionResult<{ id: string }>> {
  const authCtx = await requireAdminContext();
  if (!authCtx.success) {
    return authCtx;
  }

  const parsed = createAdminUserSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Dados do usuário inválidos.",
    };
  }

  try {
    const created = await createAdminUser(parsed.data);
    revalidatePath(ROUTES.admin);
    return { success: true, data: created };
  } catch (error) {
    return { success: false, error: mapAdminError(error) };
  }
}

/**
 * Server Action to update a user's global role.
 */
export async function setUserRoleAction(
  input: SetUserRoleInput,
): Promise<ActionResult<{ userId: string }>> {
  const authCtx = await requireAdminContext();
  if (!authCtx.success) {
    return authCtx;
  }

  const parsed = setUserRoleSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Dados inválidos.",
    };
  }

  if (parsed.data.userId === authCtx.data.adminUserId) {
    return {
      success: false,
      error: "Você não pode alterar ou remover sua própria conta.",
    };
  }

  try {
    await setAdminUserRole(parsed.data.userId, parsed.data.role);
    revalidatePath(ROUTES.admin);
    return { success: true, data: { userId: parsed.data.userId } };
  } catch (error) {
    return { success: false, error: mapAdminError(error) };
  }
}

/**
 * Server Action to ban a user.
 */
export async function banUserAction(
  input: BanUserInput,
): Promise<ActionResult<{ userId: string }>> {
  const authCtx = await requireAdminContext();
  if (!authCtx.success) {
    return authCtx;
  }

  const parsed = banUserSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Dados inválidos.",
    };
  }

  if (parsed.data.userId === authCtx.data.adminUserId) {
    return {
      success: false,
      error: "Você não pode alterar ou remover sua própria conta.",
    };
  }

  try {
    await banAdminUser(parsed.data.userId, parsed.data.banReason);
    revalidatePath(ROUTES.admin);
    return { success: true, data: { userId: parsed.data.userId } };
  } catch (error) {
    return { success: false, error: mapAdminError(error) };
  }
}

/**
 * Server Action to unban a user.
 */
export async function unbanUserAction(
  userId: string,
): Promise<ActionResult<{ userId: string }>> {
  const authCtx = await requireAdminContext();
  if (!authCtx.success) {
    return authCtx;
  }

  const parsed = adminUserIdSchema.safeParse({ userId });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "ID de usuário inválido.",
    };
  }

  try {
    await unbanAdminUser(parsed.data.userId);
    revalidatePath(ROUTES.admin);
    return { success: true, data: { userId: parsed.data.userId } };
  } catch (error) {
    return { success: false, error: mapAdminError(error) };
  }
}

/**
 * Server Action to permanently remove a user.
 */
export async function removeUserAction(
  userId: string,
): Promise<ActionResult<{ userId: string }>> {
  const authCtx = await requireAdminContext();
  if (!authCtx.success) {
    return authCtx;
  }

  const parsed = adminUserIdSchema.safeParse({ userId });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "ID de usuário inválido.",
    };
  }

  if (parsed.data.userId === authCtx.data.adminUserId) {
    return {
      success: false,
      error: "Você não pode alterar ou remover sua própria conta.",
    };
  }

  try {
    await removeAdminUser(parsed.data.userId);
    revalidatePath(ROUTES.admin);
    return { success: true, data: { userId: parsed.data.userId } };
  } catch (error) {
    return { success: false, error: mapAdminError(error) };
  }
}

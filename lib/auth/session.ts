import { cache } from "react";
import "server-only";
import { auth } from "./auth";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import type { ActionResult } from "@/types/actions";

export const getSession = cache(async (disableCookieCache = false) => {
  return await auth.api.getSession({
    headers: await headers(),
    query: { disableCookieCache },
  });
});

export const verifySession = cache(async (disableCookieCache = false) => {
  const session = await getSession(disableCookieCache);
  if (!session?.user) redirect(ROUTES.auth.signIn);
  return session;
});

export async function requireRole(allowedRoles: string[]) {
  const session = await verifySession(true);
  if (!session.user.role || !allowedRoles.includes(session.user.role))
    notFound();
  return session;
}

/**
 * Validates session and active organization for Server Actions.
 * Pass `disableCookieCache = true` for mutations to guarantee fresh DB session verification.
 */
export async function getAuthorizedOrgContext(
  disableCookieCache = false,
): Promise<ActionResult<{ userId: string; organizationId: string }>> {
  const session = await getSession(disableCookieCache);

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

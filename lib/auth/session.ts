import { cache } from "react";
import "server-only";
import { auth } from "./auth";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";

export const getSession = cache(async () => {
  return await auth.api.getSession({ headers: await headers() });
});

export const verifySession = cache(async () => {
  const session = await getSession();
  if (!session?.user) redirect(ROUTES.auth.signIn);
  return session;
});

export async function requireRole(allowedRoles: string[]) {
  const session = await verifySession();
  if (!session.user.role || !allowedRoles.includes(session.user.role))
    notFound();
  return session;
}

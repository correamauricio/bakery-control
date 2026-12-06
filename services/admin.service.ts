import "server-only";

import { count, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db/drizzle";
import { organization, product, quotation, user } from "@/db/schema";
import { auth } from "@/lib/auth/auth";
import type { CreateAdminUserInput, UserRole } from "@/validations/admin.schema";

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: string;
  banned: boolean;
  banReason: string | null;
  createdAt: Date;
}

export interface AdminOverviewStats {
  totalUsers: number;
  totalAdmins: number;
  bannedUsers: number;
  totalOrganizations: number;
  totalProducts: number;
  totalQuotations: number;
}

/**
 * Lists platform users via Better Auth admin API.
 */
export async function listAdminUsers(search?: string): Promise<AdminUserItem[]> {
  const response = await auth.api.listUsers({
    headers: await headers(),
    query: {
      limit: 100,
      sortBy: "createdAt",
      sortDirection: "desc",
      ...(search
        ? {
            searchValue: search,
            searchField: "name",
            searchOperator: "contains",
          }
        : {}),
    },
  });

  return response.users.map((item) => ({
    id: item.id,
    name: item.name,
    email: item.email,
    role: item.role ?? "user",
    banned: Boolean(item.banned),
    banReason: item.banReason ?? null,
    createdAt:
      item.createdAt instanceof Date
        ? item.createdAt
        : new Date(item.createdAt),
  }));
}

/**
 * Fetches global system counts for the admin overview dashboard.
 */
export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  const [
    [{ totalUsers }],
    [{ totalAdmins }],
    [{ bannedUsers }],
    [{ totalOrganizations }],
    [{ totalProducts }],
    [{ totalQuotations }],
  ] = await Promise.all([
    db.select({ totalUsers: count() }).from(user),
    db
      .select({ totalAdmins: count() })
      .from(user)
      .where(eq(user.role, "admin")),
    db
      .select({ bannedUsers: count() })
      .from(user)
      .where(eq(user.banned, true)),
    db.select({ totalOrganizations: count() }).from(organization),
    db.select({ totalProducts: count() }).from(product),
    db.select({ totalQuotations: count() }).from(quotation),
  ]);

  return {
    totalUsers,
    totalAdmins,
    bannedUsers,
    totalOrganizations,
    totalProducts,
    totalQuotations,
  };
}

/**
 * Creates a user through Better Auth admin API.
 */
export async function createAdminUser(
  input: CreateAdminUserInput,
): Promise<{ id: string }> {
  const response = await auth.api.createUser({
    headers: await headers(),
    body: {
      name: input.name,
      email: input.email,
      password: input.password,
      role: input.role,
    },
  });

  return { id: response.user.id };
}

/**
 * Updates a user's global role via Better Auth admin API.
 */
export async function setAdminUserRole(
  userId: string,
  role: UserRole,
): Promise<void> {
  await auth.api.setRole({
    headers: await headers(),
    body: {
      userId,
      role,
    },
  });
}

/**
 * Bans a user via Better Auth admin API.
 */
export async function banAdminUser(
  userId: string,
  banReason?: string,
): Promise<void> {
  await auth.api.banUser({
    headers: await headers(),
    body: {
      userId,
      banReason: banReason?.trim() ? banReason.trim() : undefined,
    },
  });
}

/**
 * Removes a ban from a user via Better Auth admin API.
 */
export async function unbanAdminUser(userId: string): Promise<void> {
  await auth.api.unbanUser({
    headers: await headers(),
    body: {
      userId,
    },
  });
}

/**
 * Permanently removes a user via Better Auth admin API.
 */
export async function removeAdminUser(userId: string): Promise<void> {
  await auth.api.removeUser({
    headers: await headers(),
    body: {
      userId,
    },
  });
}

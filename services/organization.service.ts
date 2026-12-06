import "server-only";

import { asc, eq } from "drizzle-orm";
import { db } from "@/db/drizzle";
import { member, organization } from "@/db/schema";

export interface OrganizationSummary {
  id: string;
  name: string;
  slug: string;
  role: string;
}

/**
 * Lists all organizations the given user belongs to, ordered by name.
 */
export async function listUserOrganizations(
  userId: string,
): Promise<OrganizationSummary[]> {
  return db
    .select({
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      role: member.role,
    })
    .from(member)
    .innerJoin(organization, eq(member.organizationId, organization.id))
    .where(eq(member.userId, userId))
    .orderBy(asc(organization.name));
}

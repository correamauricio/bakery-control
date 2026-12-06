import { asc, eq } from "drizzle-orm";
import { betterAuth } from "better-auth/minimal";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db/drizzle";
import * as schema from "@/db/schema";
import { nextCookies } from "better-auth/next-js";
import { admin, organization } from "better-auth/plugins";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (createdSession) => {
          const [firstMembership] = await db
            .select({ organizationId: schema.member.organizationId })
            .from(schema.member)
            .where(eq(schema.member.userId, createdSession.userId))
            .orderBy(asc(schema.member.createdAt))
            .limit(1);

          if (!firstMembership) {
            return;
          }

          return {
            data: {
              ...createdSession,
              activeOrganizationId: firstMembership.organizationId,
            },
          };
        },
      },
    },
  },
  plugins: [organization(), admin(), nextCookies()], // make sure nextCookies is the last plugin in the array
});

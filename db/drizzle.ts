import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { relations } from "./schema";

const globalForDb = globalThis as unknown as {
  postgresClient?: ReturnType<typeof postgres>;
};

const client =
  globalForDb.postgresClient ??
  postgres(process.env.DATABASE_URL as string, {
    prepare: false,
    fetch_types: false,
    max: 5,
    max_pipeline: 1,
    idle_timeout: 20,
    connect_timeout: 10,
  });

globalForDb.postgresClient = client;

export const db = drizzle({ client, relations });

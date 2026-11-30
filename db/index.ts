import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'

async function main() {
    const databaseUrl = process.env.DATABASE_URL

    if (!databaseUrl) {
        throw Error("No DATABASE_URL defined")
    }

    // Disable prefetch as it is not supported for "Transaction" pool mode 
    const client = postgres(databaseUrl, { prepare: false })
    const db = drizzle({ client });
}

main();

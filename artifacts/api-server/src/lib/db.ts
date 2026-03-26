import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@workspace/db/schema";
import { logger } from "./logger";

const { Pool } = pg;

let pool: pg.Pool | null = null;
let database: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDb() {
  if (!database) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      logger.warn("DATABASE_URL not set — database features disabled");
      return null;
    }
    pool = new Pool({ connectionString: url, max: 10 });
    database = drizzle(pool, { schema });
    logger.info("Database connection pool initialized");
  }
  return database;
}

export async function closeDb(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    database = null;
    logger.info("Database connection pool closed");
  }
}

export { schema };

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import "dotenv/config";

// Import all schemas
export * from "./schema/index.js";

// Initialize database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL? process.env.DATABASE_URL : "postgresql://postgres:Aira@localhost:5432/ata_db",
});

export const db = drizzle(pool);

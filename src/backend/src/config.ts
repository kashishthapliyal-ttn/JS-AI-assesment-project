import dotenv from "dotenv";
import path from "node:path";

// Load .env from the backend root (one level up from src/)
dotenv.config({ path: path.join(__dirname, "..", ".env") });

export interface DbConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}

export const dbConfig: DbConfig = {
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? 5432),
  user: process.env.DB_USER ?? "postgres",
  password: process.env.DB_PASSWORD ?? "postgres",
  database: process.env.DB_NAME ?? "support_tickets",
};

export const PORT = Number(process.env.PORT ?? 3001);

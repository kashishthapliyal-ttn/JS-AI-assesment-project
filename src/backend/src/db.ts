import { Pool } from "pg";
import { dbConfig } from "./config";

const pool = new Pool(dbConfig);

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err);
});

export default pool;

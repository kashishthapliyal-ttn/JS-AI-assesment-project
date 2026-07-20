import express from "express";
import cors from "cors";
import { Pool } from "pg";
import { createTicketsRouter } from "./routes/tickets";
import { createUsersRouter } from "./routes/users";
import { errorHandler } from "./middleware/errorHandler";

export function createApp(pool: Pool): express.Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use("/api/users", createUsersRouter(pool));
  app.use("/api/tickets", createTicketsRouter(pool));

  app.use(errorHandler);

  return app;
}

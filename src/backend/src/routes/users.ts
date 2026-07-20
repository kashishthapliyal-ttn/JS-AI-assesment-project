import { Router, Request, Response, NextFunction } from "express";
import { Pool } from "pg";

export function createUsersRouter(pool: Pool): Router {
  const router = Router();

  router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const { rows } = await pool.query(
        "SELECT id, name, email, role FROM users ORDER BY name",
      );
      res.json(rows);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

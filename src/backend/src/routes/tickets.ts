import { Router, Request, Response, NextFunction } from "express";
import { Pool } from "pg";
import {
  CreateTicketSchema,
  UpdateTicketSchema,
  StatusChangeSchema,
  CreateCommentSchema,
  TicketQuerySchema,
} from "../schemas";
import { canTransition } from "../stateMachine";
import { NotFoundError, TransitionError, ValidationError } from "../errors";
import { Ticket, Comment } from "../types";

const TICKET_SELECT = `
  SELECT
    t.id, t.title, t.description, t.priority, t.status,
    t.assigned_to  AS "assignedTo",  u2.name AS "assignedToName",
    t.created_by   AS "createdBy",   u1.name AS "createdByName",
    t.created_at   AS "createdAt",
    t.updated_at   AS "updatedAt"
  FROM tickets t
  LEFT JOIN users u1 ON t.created_by = u1.id
  LEFT JOIN users u2 ON t.assigned_to = u2.id
`;

export function createTicketsRouter(pool: Pool): Router {
  const router = Router();

  async function getTicketById(id: number): Promise<Ticket | undefined> {
    const { rows } = await pool.query(`${TICKET_SELECT} WHERE t.id = $1`, [id]);
    return rows[0] as Ticket | undefined;
  }

  async function userExists(id: number): Promise<boolean> {
    const { rows } = await pool.query("SELECT 1 FROM users WHERE id = $1", [
      id,
    ]);
    return rows.length > 0;
  }

  // GET /api/tickets — list with optional keyword search and status filter
  router.get("/", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = TicketQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        throw new ValidationError(
          "Invalid query parameters",
          parsed.error.flatten().fieldErrors,
        );
      }
      const { q, status } = parsed.data;

      const conditions: string[] = [];
      const params: unknown[] = [];

      if (q && q.trim()) {
        params.push(`%${q.trim()}%`);
        conditions.push(
          `(t.title ILIKE $${params.length} OR t.description ILIKE $${params.length})`,
        );
      }
      if (status) {
        params.push(status);
        conditions.push(`t.status = $${params.length}`);
      }

      const where = conditions.length
        ? `WHERE ${conditions.join(" AND ")}`
        : "";
      const sql = `${TICKET_SELECT} ${where} ORDER BY t.updated_at DESC`;

      const { rows } = await pool.query(sql, params);
      res.json(rows);
    } catch (err) {
      next(err);
    }
  });

  // POST /api/tickets — create
  router.post("/", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = CreateTicketSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError(
          "Validation failed",
          parsed.error.flatten().fieldErrors,
        );
      }
      const { title, description, priority, assignedTo, createdBy } =
        parsed.data;

      if (!(await userExists(createdBy))) {
        throw new ValidationError(`User with id ${createdBy} does not exist`);
      }
      if (assignedTo != null && !(await userExists(assignedTo))) {
        throw new ValidationError(
          `Assignee user with id ${assignedTo} does not exist`,
        );
      }

      const insert = await pool.query(
        `INSERT INTO tickets (title, description, priority, assigned_to, created_by)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [title, description, priority, assignedTo ?? null, createdBy],
      );

      const ticket = await getTicketById(insert.rows[0].id as number);
      res.status(201).json(ticket);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/tickets/:id — detail with comments
  router.get(
    "/:id",
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = parseId(req.params.id);
        const ticket = await getTicketById(id);
        if (!ticket) throw new NotFoundError("Ticket not found");

        const { rows: comments } = await pool.query(
          `SELECT c.id, c.ticket_id AS "ticketId", c.message,
                c.created_by AS "createdBy", u.name AS "createdByName",
                c.created_at AS "createdAt"
         FROM comments c
         LEFT JOIN users u ON c.created_by = u.id
         WHERE c.ticket_id = $1
         ORDER BY c.created_at ASC`,
          [id],
        );

        res.json({ ...ticket, comments: comments as Comment[] });
      } catch (err) {
        next(err);
      }
    },
  );

  // PATCH /api/tickets/:id — update fields (not status)
  router.patch(
    "/:id",
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = parseId(req.params.id);
        const existing = await getTicketById(id);
        if (!existing) throw new NotFoundError("Ticket not found");

        const parsed = UpdateTicketSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new ValidationError(
            "Validation failed",
            parsed.error.flatten().fieldErrors,
          );
        }
        const data = parsed.data;

        if (data.assignedTo != null && !(await userExists(data.assignedTo))) {
          throw new ValidationError(
            `Assignee user with id ${data.assignedTo} does not exist`,
          );
        }

        const setClauses: string[] = ["updated_at = now()"];
        const params: unknown[] = [];

        if (data.title !== undefined) {
          params.push(data.title);
          setClauses.push(`title = $${params.length}`);
        }
        if (data.description !== undefined) {
          params.push(data.description);
          setClauses.push(`description = $${params.length}`);
        }
        if (data.priority !== undefined) {
          params.push(data.priority);
          setClauses.push(`priority = $${params.length}`);
        }
        if ("assignedTo" in data) {
          params.push(data.assignedTo ?? null);
          setClauses.push(`assigned_to = $${params.length}`);
        }

        params.push(id);
        await pool.query(
          `UPDATE tickets SET ${setClauses.join(", ")} WHERE id = $${params.length}`,
          params,
        );

        const updated = await getTicketById(id);
        res.json(updated);
      } catch (err) {
        next(err);
      }
    },
  );

  // PATCH /api/tickets/:id/status — status transition
  router.patch(
    "/:id/status",
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = parseId(req.params.id);
        const existing = await getTicketById(id);
        if (!existing) throw new NotFoundError("Ticket not found");

        const parsed = StatusChangeSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new ValidationError(
            "Invalid status value",
            parsed.error.flatten().fieldErrors,
          );
        }
        const { status: newStatus } = parsed.data;

        if (!canTransition(existing.status, newStatus)) {
          throw new TransitionError(
            `Cannot transition from '${existing.status}' to '${newStatus}'`,
          );
        }

        await pool.query(
          `UPDATE tickets SET status = $1, updated_at = now() WHERE id = $2`,
          [newStatus, id],
        );

        const updated = await getTicketById(id);
        res.json(updated);
      } catch (err) {
        next(err);
      }
    },
  );

  // POST /api/tickets/:id/comments — add comment
  router.post(
    "/:id/comments",
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = parseId(req.params.id);
        const { rows: ticketRows } = await pool.query(
          "SELECT 1 FROM tickets WHERE id = $1",
          [id],
        );
        if (ticketRows.length === 0)
          throw new NotFoundError("Ticket not found");

        const parsed = CreateCommentSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new ValidationError(
            "Validation failed",
            parsed.error.flatten().fieldErrors,
          );
        }
        const { message, createdBy } = parsed.data;

        if (!(await userExists(createdBy))) {
          throw new ValidationError(`User with id ${createdBy} does not exist`);
        }

        const insert = await pool.query(
          "INSERT INTO comments (ticket_id, message, created_by) VALUES ($1, $2, $3) RETURNING id",
          [id, message, createdBy],
        );

        const { rows } = await pool.query(
          `SELECT c.id, c.ticket_id AS "ticketId", c.message,
                c.created_by AS "createdBy", u.name AS "createdByName",
                c.created_at AS "createdAt"
         FROM comments c
         LEFT JOIN users u ON c.created_by = u.id
         WHERE c.id = $1`,
          [insert.rows[0].id],
        );

        res.status(201).json(rows[0] as Comment);
      } catch (err) {
        next(err);
      }
    },
  );

  return router;
}

function parseId(raw: string): number {
  const id = parseInt(raw, 10);
  if (isNaN(id) || id <= 0) throw new ValidationError("Invalid ticket ID");
  return id;
}

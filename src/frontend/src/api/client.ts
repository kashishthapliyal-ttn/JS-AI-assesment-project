import { Ticket, TicketWithComments, User, Comment } from "../types";

const BASE = "/api";

/** Error carrying the backend's structured error payload. */
export class ApiError extends Error {
  public readonly status: number;
  public readonly details?: unknown;
  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new ApiError(0, "Could not reach the server. Check your connection.");
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let details: unknown;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
      details = body?.details;
    } catch {
      // Non-JSON error body — keep default message
    }
    throw new ApiError(res.status, message, details);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export interface ListParams {
  q?: string;
  status?: string;
}

export const api = {
  getUsers: () => request<User[]>("/users"),

  listTickets: (params: ListParams = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set("q", params.q);
    if (params.status) qs.set("status", params.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<Ticket[]>(`/tickets${suffix}`);
  },

  getTicket: (id: number) => request<TicketWithComments>(`/tickets/${id}`),

  createTicket: (body: {
    title: string;
    description: string;
    priority: string;
    assignedTo: number | null;
    createdBy: number;
  }) =>
    request<Ticket>("/tickets", { method: "POST", body: JSON.stringify(body) }),

  updateTicket: (
    id: number,
    body: Partial<{
      title: string;
      description: string;
      priority: string;
      assignedTo: number | null;
    }>,
  ) =>
    request<Ticket>(`/tickets/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  changeStatus: (id: number, status: string) =>
    request<Ticket>(`/tickets/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  addComment: (id: number, body: { message: string; createdBy: number }) =>
    request<Comment>(`/tickets/${id}/comments`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

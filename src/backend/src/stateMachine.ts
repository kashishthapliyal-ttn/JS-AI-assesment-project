import { TicketStatus } from "./types";

const ALLOWED_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  Open: ["In Progress", "Cancelled"],
  "In Progress": ["Resolved", "Cancelled"],
  Resolved: ["Closed"],
  Closed: [],
  Cancelled: [],
};

export function canTransition(from: TicketStatus, to: TicketStatus): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function getValidNextStatuses(current: TicketStatus): TicketStatus[] {
  return ALLOWED_TRANSITIONS[current] ?? [];
}

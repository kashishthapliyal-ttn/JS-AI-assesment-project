import { TicketPriority, TicketStatus } from "../types";

export function PriorityBadge({
  priority,
}: Readonly<{ priority: TicketPriority }>) {
  return <span className={`badge prio-${priority}`}>{priority}</span>;
}

export function StatusBadge({ status }: Readonly<{ status: TicketStatus }>) {
  const cls = status.replace(/\s+/g, "");
  return <span className={`badge st-${cls}`}>{status}</span>;
}

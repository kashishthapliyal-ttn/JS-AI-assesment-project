import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { Ticket, STATUSES } from "../types";
import { PriorityBadge, StatusBadge } from "../components/Badges";

export default function TicketList() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listTickets({
        q: q.trim() || undefined,
        status: status || undefined,
      });
      setTickets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }, [q, status]);

  // Debounce search / filter changes
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div>
      <div className="toolbar">
        <input
          type="text"
          placeholder="Search tickets…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ minWidth: 220 }}
          aria-label="Search tickets"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <div className="spacer" />
        <button onClick={() => navigate("/tickets/new")}>+ New Ticket</button>
      </div>

      {error && (
        <div className="error-banner">
          {error}{" "}
          <button
            className="secondary"
            onClick={load}
            style={{ marginLeft: 8 }}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="state">Loading tickets…</div>
      ) : tickets.length === 0 ? (
        <div className="state">No tickets found.</div>
      ) : (
        tickets.map((t) => (
          <Link key={t.id} to={`/tickets/${t.id}`} className="ticket-row">
            <span className="title">
              #{t.id} — {t.title}
            </span>
            <PriorityBadge priority={t.priority} />
            <StatusBadge status={t.status} />
            <span className="meta">{t.assignedToName ?? "Unassigned"}</span>
          </Link>
        ))
      )}
    </div>
  );
}

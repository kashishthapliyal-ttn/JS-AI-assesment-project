import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { api, ApiError } from "../api/client";
import { TicketWithComments, User, NEXT_STATUSES } from "../types";
import { PriorityBadge, StatusBadge } from "../components/Badges";
import EditTicketForm from "../components/EditTicketForm";
import Comments from "../components/Comments";

export default function TicketDetail() {
  const { id } = useParams();
  const ticketId = Number(id);

  const [ticket, setTicket] = useState<TicketWithComments | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [editing, setEditing] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusBusy, setStatusBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const data = await api.getTicket(ticketId);
      setTicket(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) setNotFound(true);
      else
        setError(err instanceof Error ? err.message : "Failed to load ticket");
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    api
      .getUsers()
      .then(setUsers)
      .catch(() => {});
  }, []);

  async function changeStatus(status: string) {
    setStatusBusy(true);
    setStatusError(null);
    try {
      const updated = await api.changeStatus(ticketId, status);
      setTicket((prev) => (prev ? { ...prev, ...updated } : prev));
    } catch (err) {
      setStatusError(
        err instanceof Error ? err.message : "Could not change status",
      );
    } finally {
      setStatusBusy(false);
    }
  }

  if (loading) return <div className="state">Loading ticket…</div>;
  if (notFound)
    return (
      <div className="state">
        Ticket not found. <Link to="/">Back to list</Link>
      </div>
    );
  if (error)
    return (
      <div className="error-banner">
        {error}{" "}
        <button className="secondary" onClick={load} style={{ marginLeft: 8 }}>
          Retry
        </button>
      </div>
    );
  if (!ticket) return null;

  const nextStatuses = NEXT_STATUSES[ticket.status];

  return (
    <div>
      <Link to="/" className="meta">
        ← Back to list
      </Link>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="detail-header">
          <h1>
            #{ticket.id} — {ticket.title}
          </h1>
          <PriorityBadge priority={ticket.priority} />
          <StatusBadge status={ticket.status} />
        </div>
        <div className="detail-meta">
          <span>Created by {ticket.createdByName}</span>
          <span>Assigned to {ticket.assignedToName ?? "Unassigned"}</span>
          <span>Updated {new Date(ticket.updatedAt).toLocaleString()}</span>
        </div>

        {!editing ? (
          <>
            <p style={{ whiteSpace: "pre-wrap" }}>{ticket.description}</p>
            <button className="secondary" onClick={() => setEditing(true)}>
              Edit fields
            </button>
          </>
        ) : (
          <EditTicketForm
            ticket={ticket}
            users={users}
            onCancel={() => setEditing(false)}
            onSaved={(updated) => {
              setTicket((prev) => (prev ? { ...prev, ...updated } : prev));
              setEditing(false);
            }}
          />
        )}

        <div className="section">
          <h2>Status</h2>
          {statusError && <div className="error-banner">{statusError}</div>}
          {nextStatuses.length === 0 ? (
            <p className="meta">
              This ticket is {ticket.status.toLowerCase()}. No further status
              changes are allowed.
            </p>
          ) : (
            <div className="status-actions">
              {nextStatuses.map((s) => (
                <button
                  key={s}
                  disabled={statusBusy}
                  onClick={() => changeStatus(s)}
                >
                  Move to {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="section">
          <h2>Comments</h2>
          <Comments
            ticketId={ticket.id}
            comments={ticket.comments}
            users={users}
            onAdded={(comment) =>
              setTicket((prev) =>
                prev
                  ? { ...prev, comments: [...prev.comments, comment] }
                  : prev,
              )
            }
          />
        </div>
      </div>
    </div>
  );
}

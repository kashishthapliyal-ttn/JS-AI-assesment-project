import { useState } from "react";
import { api, ApiError } from "../api/client";
import { Ticket, User, PRIORITIES } from "../types";

interface Props {
  ticket: Ticket;
  users: User[];
  onCancel: () => void;
  onSaved: (updated: Ticket) => void;
}

export default function EditTicketForm({
  ticket,
  users,
  onCancel,
  onSaved,
}: Readonly<Props>) {
  const [title, setTitle] = useState(ticket.title);
  const [description, setDescription] = useState(ticket.description);
  const [priority, setPriority] = useState<string>(ticket.priority);
  const [assignedTo, setAssignedTo] = useState<string>(
    ticket.assignedTo ? String(ticket.assignedTo) : "",
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const updated = await api.updateTicket(ticket.id, {
        title,
        description,
        priority,
        assignedTo: assignedTo ? Number(assignedTo) : null,
      });
      onSaved(updated);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not save changes",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save}>
      {error && <div className="error-banner">{error}</div>}
      <div className="field">
        <label>Title</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="field">
        <label>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />
      </div>
      <div className="field">
        <label>Priority</label>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>Assignee</label>
        <select
          value={assignedTo}
          onChange={(e) => setAssignedTo(e.target.value)}
        >
          <option value="">Unassigned</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </div>
      <div className="row">
        <button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </button>
        <button type="button" className="secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

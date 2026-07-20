import { useState } from "react";
import { api, ApiError } from "../api/client";
import { Comment, User } from "../types";

interface Props {
  ticketId: number;
  comments: Comment[];
  users: User[];
  onAdded: (comment: Comment) => void;
}

export default function Comments({
  ticketId,
  comments,
  users,
  onAdded,
}: Readonly<Props>) {
  const [message, setMessage] = useState("");
  const [createdBy, setCreatedBy] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const comment = await api.addComment(ticketId, {
        message,
        createdBy: Number(createdBy),
      });
      onAdded(comment);
      setMessage("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add comment");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {comments.length === 0 ? (
        <p className="meta">No comments yet.</p>
      ) : (
        comments.map((c) => (
          <div key={c.id} className="comment">
            <div>
              <span className="author">{c.createdByName}</span>
              <span className="time">
                {new Date(c.createdAt).toLocaleString()}
              </span>
            </div>
            <div style={{ whiteSpace: "pre-wrap" }}>{c.message}</div>
          </div>
        ))
      )}

      <form onSubmit={submit} style={{ marginTop: 12 }}>
        {error && <div className="error-banner">{error}</div>}
        <div className="field">
          <label>Add a comment</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            placeholder="Write a comment…"
          />
        </div>
        <div className="row">
          <select
            value={createdBy}
            onChange={(e) => setCreatedBy(e.target.value)}
            aria-label="Comment author"
          >
            <option value="">Select author</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={busy || !message.trim() || !createdBy}
          >
            {busy ? "Posting…" : "Post Comment"}
          </button>
        </div>
      </form>
    </div>
  );
}

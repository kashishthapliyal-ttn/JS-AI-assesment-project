-- Support Ticket Management System — Seed Data (PostgreSQL)
-- Apply via: npm run db:seed (from src/backend/)
-- Idempotent: safe to re-run (ON CONFLICT DO NOTHING + sequence resets).

-- ── Users ────────────────────────────────────────────────────────────────
INSERT INTO users (id, name, email, role) VALUES
  (1, 'Alice Johnson', 'alice@example.com', 'admin'),
  (2, 'Bob Smith',     'bob@example.com',   'agent'),
  (3, 'Carol White',   'carol@example.com', 'agent'),
  (4, 'Dave Brown',    'dave@example.com',  'agent')
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));

-- ── Tickets ──────────────────────────────────────────────────────────────
INSERT INTO tickets (id, title, description, priority, status, assigned_to, created_by) VALUES
  (1, 'Login page broken',
      'Users cannot log in with correct credentials. Returns 401 even for valid accounts.',
      'High', 'Open', 2, 1),
  (2, 'Dashboard loads slowly',
      'The main dashboard takes over 8 seconds to load on first visit.',
      'Medium', 'In Progress', 3, 2),
  (3, 'Export to CSV missing headers',
      'When exporting ticket data, the CSV file is missing column headers.',
      'Low', 'Resolved', 4, 1)
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('tickets', 'id'), (SELECT MAX(id) FROM tickets));

-- ── Comments ─────────────────────────────────────────────────────────────
INSERT INTO comments (id, ticket_id, message, created_by) VALUES
  (1, 1, 'Reproduced on Chrome and Firefox. Investigating auth service.', 2),
  (2, 2, 'Profiling shows the issue is in the analytics query.', 3),
  (3, 2, 'Added DB indexes. Waiting for confirmation that it improved.', 3),
  (4, 3, 'Fix deployed. CSV now includes headers. Marking resolved.', 4)
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('comments', 'id'), (SELECT MAX(id) FROM comments));

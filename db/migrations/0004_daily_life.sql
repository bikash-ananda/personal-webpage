-- Daily Life domain extension. Apply after 0001_personal_os_core.sql.
-- Uses the existing owner identity, projects, tasks and append-only activity journal.
BEGIN;

-- Required for composite task ownership references from reminders.
CREATE UNIQUE INDEX IF NOT EXISTS personal_tasks_id_owner_uq ON personal_tasks(id, owner_id);

CREATE TABLE IF NOT EXISTS personal_reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  task_id uuid,
  project_id uuid,
  title text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 240),
  notes text NOT NULL DEFAULT '' CHECK (length(notes) <= 5000),
  due_at timestamptz NOT NULL,
  timezone text NOT NULL DEFAULT 'Asia/Kathmandu' CHECK (length(timezone) BETWEEN 1 AND 80),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','dismissed','completed')),
  recurrence jsonb NOT NULL DEFAULT '{"frequency":"none","interval":1}'::jsonb
    CHECK (jsonb_typeof(recurrence) = 'object'),
  dismissed_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (task_id, owner_id) REFERENCES personal_tasks(id, owner_id) ON DELETE SET NULL (task_id),
  FOREIGN KEY (project_id, owner_id) REFERENCES personal_projects(id, owner_id) ON DELETE SET NULL (project_id),
  CHECK ((status <> 'completed') OR completed_at IS NOT NULL),
  CHECK ((status <> 'dismissed') OR dismissed_at IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS personal_reminders_owner_due_idx
  ON personal_reminders(owner_id, due_at) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS personal_reminders_task_idx ON personal_reminders(task_id) WHERE task_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS personal_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 240),
  description text NOT NULL DEFAULT '' CHECK (length(description) <= 10000),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','completed','archived')),
  target_value numeric(14,3),
  current_value numeric(14,3) NOT NULL DEFAULT 0,
  unit text NOT NULL DEFAULT '' CHECK (length(unit) <= 40),
  target_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (target_value IS NULL OR target_value >= 0),
  CHECK (current_value >= 0)
);
CREATE INDEX IF NOT EXISTS personal_goals_owner_status_idx ON personal_goals(owner_id,status,target_date);

CREATE TABLE IF NOT EXISTS personal_routines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 200),
  description text NOT NULL DEFAULT '' CHECK (length(description) <= 5000),
  timezone text NOT NULL DEFAULT 'Asia/Kathmandu' CHECK (length(timezone) BETWEEN 1 AND 80),
  recurrence jsonb NOT NULL CHECK (jsonb_typeof(recurrence) = 'object'),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS personal_routines_owner_active_idx ON personal_routines(owner_id,is_active);
CREATE UNIQUE INDEX IF NOT EXISTS personal_routines_id_owner_uq ON personal_routines(id,owner_id);

CREATE TABLE IF NOT EXISTS routine_occurrences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  routine_id uuid NOT NULL,
  owner_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  local_date date NOT NULL,
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('completed','skipped')),
  note text NOT NULL DEFAULT '' CHECK (length(note) <= 2000),
  completed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(routine_id, local_date),
  FOREIGN KEY (routine_id, owner_id) REFERENCES personal_routines(id, owner_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS routine_occurrences_owner_date_idx ON routine_occurrences(owner_id,local_date DESC);

COMMIT;

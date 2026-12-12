-- Disposable PostgreSQL integration checks for Daily Life owner constraints.
BEGIN;
INSERT INTO "user"(id) VALUES ('daily-owner-a'),('daily-owner-b') ON CONFLICT DO NOTHING;
DO $$
DECLARE
  project_a uuid;
  project_b uuid;
  task_a uuid;
  reminder_a uuid;
  goal_a uuid;
  routine_a uuid;
BEGIN
  INSERT INTO personal_projects(owner_id,name) VALUES ('daily-owner-a','Daily Life A') RETURNING id INTO project_a;
  INSERT INTO personal_projects(owner_id,name) VALUES ('daily-owner-b','Daily Life B') RETURNING id INTO project_b;
  INSERT INTO personal_tasks(owner_id,project_id,title) VALUES ('daily-owner-a',project_a,'Prepare study plan') RETURNING id INTO task_a;

  INSERT INTO personal_reminders(owner_id,task_id,project_id,title,due_at,timezone)
  VALUES ('daily-owner-a',task_a,project_a,'Review study plan','2026-12-12 08:00:00+05:45','Asia/Kathmandu')
  RETURNING id INTO reminder_a;

  BEGIN
    INSERT INTO personal_reminders(owner_id,task_id,title,due_at)
    VALUES ('daily-owner-b',task_a,'Cross-owner task link',now());
    RAISE EXCEPTION 'cross-owner task reference unexpectedly succeeded';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;

  INSERT INTO personal_goals(owner_id,title,target_value,current_value,unit,target_date)
  VALUES ('daily-owner-a','Complete robotics course',12,3,'lessons','2027-03-31') RETURNING id INTO goal_a;
  INSERT INTO personal_routines(owner_id,title,timezone,recurrence)
  VALUES ('daily-owner-a','Morning learning','Asia/Kathmandu','{"frequency":"weekly","interval":1,"weekdays":[1,2,3,4,5]}'::jsonb)
  RETURNING id INTO routine_a;
  INSERT INTO routine_occurrences(routine_id,owner_id,local_date,status)
  VALUES (routine_a,'daily-owner-a','2026-12-12','completed');
  INSERT INTO routine_occurrences(routine_id,owner_id,local_date,status)
  VALUES (routine_a,'daily-owner-a','2026-12-12','skipped')
  ON CONFLICT (routine_id,local_date) DO UPDATE SET status=EXCLUDED.status;
  IF (SELECT count(*) FROM routine_occurrences WHERE routine_id=routine_a AND local_date='2026-12-12') <> 1 THEN
    RAISE EXCEPTION 'routine occurrence upsert is not idempotent';
  END IF;

  IF ('2026-12-12'::date::timestamp AT TIME ZONE 'Asia/Kathmandu') <> '2026-12-11 18:15:00+00'::timestamptz
     OR (('2026-12-12'::date + 1)::timestamp AT TIME ZONE 'Asia/Kathmandu') <> '2026-12-12 18:15:00+00'::timestamptz THEN
    RAISE EXCEPTION 'Asia/Kathmandu local-day UTC boundaries are incorrect';
  END IF;

  BEGIN
    INSERT INTO routine_occurrences(routine_id,owner_id,local_date,status)
    VALUES (routine_a,'daily-owner-b','2026-12-12','completed');
    RAISE EXCEPTION 'cross-owner routine occurrence unexpectedly succeeded';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;

  IF NOT EXISTS (SELECT 1 FROM personal_reminders WHERE id=reminder_a AND owner_id='daily-owner-a') THEN
    RAISE EXCEPTION 'owner reminder not persisted';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM personal_goals WHERE id=goal_a AND owner_id='daily-owner-a') THEN
    RAISE EXCEPTION 'owner goal not persisted';
  END IF;
END $$;
ROLLBACK;

import { NextResponse } from "next/server";
import { pool } from "@/lib/auth";
import { getOwnerContext } from "@/lib/server/owner";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "private, no-store, max-age=0" };
function validTimezone(value: string) {
  try { new Intl.DateTimeFormat("en", { timeZone: value }); return true; } catch { return false; }
}

export async function GET(request: Request) {
  const owner = await getOwnerContext();
  if (!owner.ok) return NextResponse.json({ error: owner.error }, { status: owner.status, headers: noStore });
  const url = new URL(request.url);
  const date = url.searchParams.get("date") || new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date());
  const timezone = url.searchParams.get("timezone") || "Asia/Kathmandu";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date + "T00:00:00Z")) || !validTimezone(timezone)) {
    return NextResponse.json({ error: "Provide a valid local date and IANA timezone." }, { status: 400, headers: noStore });
  }
  try {
    const result = await pool.query(
      `WITH bounds AS (
         SELECT ($2::date::timestamp AT TIME ZONE $3) AS starts_at,
                (($2::date + 1)::timestamp AT TIME ZONE $3) AS ends_at
       )
       SELECT 'task' AS kind, t.id, t.title, t.status, t.priority, t.due_at AS at, NULL::text AS timezone
       FROM personal_tasks t, bounds b
       WHERE t.owner_id=$1 AND t.status NOT IN ('done','cancelled') AND t.due_at >= b.starts_at AND t.due_at < b.ends_at
       UNION ALL
       SELECT 'reminder', r.id, r.title, r.status, 'medium', r.due_at, r.timezone
       FROM personal_reminders r, bounds b
       WHERE r.owner_id=$1 AND r.status='pending' AND r.due_at >= b.starts_at AND r.due_at < b.ends_at
       ORDER BY at ASC LIMIT 200`,
      [owner.ownerId, date, timezone]
    );
    const [goals, routines] = await Promise.all([
      pool.query("SELECT id,title,status,current_value,target_value,unit,target_date FROM personal_goals WHERE owner_id=$1 AND status IN ('active','paused') ORDER BY target_date NULLS LAST,updated_at DESC LIMIT 50", [owner.ownerId]),
      pool.query("SELECT r.id,r.title,r.description,r.timezone,r.recurrence, o.status AS today_status FROM personal_routines r LEFT JOIN routine_occurrences o ON o.routine_id=r.id AND o.owner_id=r.owner_id AND o.local_date=$2::date WHERE r.owner_id=$1 AND r.is_active=true ORDER BY r.created_at LIMIT 50", [owner.ownerId,date])
    ]);
    return NextResponse.json({ date, timezone, items: result.rows, goals: goals.rows, routines: routines.rows }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "Daily agenda is unavailable. Confirm the Daily Life migration is applied." }, { status: 503, headers: noStore });
  }
}

import { NextResponse } from "next/server";
import { pool } from "@/lib/auth";
import { getOwnerContext, hasTrustedMutationOrigin } from "@/lib/server/owner";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "private, no-store, max-age=0" };
const frequencies = ["none","daily","weekly","monthly"] as const;
function validTimezone(value: string) { try { new Intl.DateTimeFormat("en", { timeZone: value }); return true; } catch { return false; } }
function validRecurrence(value: unknown): value is { frequency: typeof frequencies[number]; interval: number; weekdays?: number[] } {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const v = value as Record<string, unknown>;
  if (v.frequency !== "none" || !frequencies.includes(v.frequency as typeof frequencies[number]) || !Number.isInteger(v.interval) || Number(v.interval) < 1 || Number(v.interval) > 365) return false;
  if (v.frequency === "weekly" && v.weekdays !== undefined && (!Array.isArray(v.weekdays) || v.weekdays.length > 7 || v.weekdays.some(d => !Number.isInteger(d) || Number(d) < 1 || Number(d) > 7))) return false;
  return Object.keys(v).every(k => ["frequency","interval","weekdays"].includes(k));
}
export async function GET() {
  const owner=await getOwnerContext();
  if(!owner.ok) return NextResponse.json({error:owner.error},{status:owner.status,headers:noStore});
  try {
    const result=await pool.query("SELECT id,task_id,project_id,title,notes,due_at,timezone,status,recurrence,created_at,updated_at FROM personal_reminders WHERE owner_id=$1 ORDER BY due_at DESC LIMIT 200",[owner.ownerId]);
    return NextResponse.json({reminders:result.rows},{headers:noStore});
  } catch { return NextResponse.json({error:"Reminder storage is unavailable."},{status:503,headers:noStore}); }
}
export async function POST(request:Request) {
  if(!hasTrustedMutationOrigin(request)) return NextResponse.json({error:"Request origin is not allowed."},{status:403,headers:noStore});
  const owner=await getOwnerContext();
  if(!owner.ok) return NextResponse.json({error:owner.error},{status:owner.status,headers:noStore});
  let input:Record<string,unknown>;
  try { const body=await request.json(); if(!body||typeof body!=="object"||Array.isArray(body)) throw new Error(); input=body as Record<string,unknown>; } catch { return NextResponse.json({error:"A valid JSON body is required."},{status:400,headers:noStore}); }
  const title=typeof input.title==="string"?input.title.trim():"";
  const dueAt=typeof input.dueAt==="string" && !Number.isNaN(Date.parse(input.dueAt))?new Date(input.dueAt).toISOString():null;
  const timezone=typeof input.timezone==="string"?input.timezone:"Asia/Kathmandu";
  const taskId=input.taskId==null||input.taskId===""?null:String(input.taskId);
  const projectId=input.projectId==null||input.projectId===""?null:String(input.projectId);
  const recurrence=input.recurrence??{frequency:"none",interval:1};
  if(!title||title.length>240||!dueAt||!validTimezone(timezone)||!validRecurrence(recurrence)|| (taskId!==null&&!/^[0-9a-f-]{36}$/i.test(taskId)) || (projectId!==null&&!/^[0-9a-f-]{36}$/i.test(projectId)) || (input.notes!==undefined&&(typeof input.notes!=="string"||input.notes.length>5000))) return NextResponse.json({error:"Reminder details, date, timezone or recurrence are invalid."},{status:400,headers:noStore});
  try {
    const result=await pool.query(
      `WITH created AS (
        INSERT INTO personal_reminders(owner_id,task_id,project_id,title,notes,due_at,timezone,recurrence)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8::jsonb)
        RETURNING id,task_id,project_id,title,notes,due_at,timezone,status,recurrence,created_at,updated_at
      ), logged AS (
        INSERT INTO activity_events(owner_id,actor_type,event_type,resource_type,resource_id,summary,details)
        SELECT $1,'owner','reminder.created','reminder',id::text,'Created reminder: '||title,jsonb_build_object('due_at',due_at,'timezone',timezone) FROM created
      ) SELECT * FROM created`,
      [owner.ownerId,taskId,projectId,title,typeof input.notes==="string"?input.notes:"",dueAt,timezone,JSON.stringify(recurrence)]
    );
    return NextResponse.json({reminder:result.rows[0]},{status:201,headers:noStore});
  } catch { return NextResponse.json({error:"Reminder could not be saved. Check task/project ownership and migration."},{status:400,headers:noStore}); }
}
export async function PATCH(request:Request) {
  if(!hasTrustedMutationOrigin(request)) return NextResponse.json({error:"Request origin is not allowed."},{status:403,headers:noStore});
  const owner=await getOwnerContext();
  if(!owner.ok) return NextResponse.json({error:owner.error},{status:owner.status,headers:noStore});
  let input:Record<string,unknown>;
  try { const body=await request.json(); if(!body||typeof body!=="object"||Array.isArray(body)) throw new Error(); input=body as Record<string,unknown>; } catch { return NextResponse.json({error:"A valid JSON body is required."},{status:400,headers:noStore}); }
  const id=typeof input.id==="string"?input.id:"";
  if(!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({error:"A valid reminder ID is required."},{status:400,headers:noStore});
  const status=typeof input.status==="string"?input.status:null;
  if(status!==null) {
    if(!["dismissed","completed"].includes(status)) return NextResponse.json({error:"Only completed or dismissed are valid reminder terminal states."},{status:400,headers:noStore});
    try {
      const result=await pool.query(
        `WITH updated AS (
          UPDATE personal_reminders SET status=$3,dismissed_at=CASE WHEN $3='dismissed' THEN now() ELSE NULL END,completed_at=CASE WHEN $3='completed' THEN now() ELSE NULL END,updated_at=now()
          WHERE id=$1 AND owner_id=$2 AND status='pending' RETURNING id,title,status
        ), logged AS (
          INSERT INTO activity_events(owner_id,actor_type,event_type,resource_type,resource_id,summary,details)
          SELECT $2,'owner','reminder.'||status,'reminder',id::text,'Updated reminder: '||title,jsonb_build_object('status',status) FROM updated
        ) SELECT * FROM updated`,
        [id,owner.ownerId,status]
      );
      if(!result.rowCount) return NextResponse.json({error:"Pending reminder not found."},{status:404,headers:noStore});
      return NextResponse.json({reminder:result.rows[0]},{headers:noStore});
    } catch { return NextResponse.json({error:"Reminder could not be updated."},{status:503,headers:noStore}); }
  }

  const title=input.title===undefined?null:(typeof input.title==="string"?input.title.trim():"");
  const notes=input.notes===undefined?null:(typeof input.notes==="string"?input.notes:null);
  const dueAt=input.dueAt===undefined?null:(typeof input.dueAt==="string"&&!Number.isNaN(Date.parse(input.dueAt))?new Date(input.dueAt).toISOString():null);
  const timezone=input.timezone===undefined?null:(typeof input.timezone==="string"?input.timezone:null);
  const hasChanges=["title","notes","dueAt","timezone"].some(key=>Object.hasOwn(input,key));
  if((title!==null&&(!title||title.length>240))||(notes===null&&input.notes!==undefined)||(notes!==null&&notes.length>5000)||(input.dueAt!==undefined&&!dueAt)||(timezone!==null&&!validTimezone(timezone))||!hasChanges) {
    return NextResponse.json({error:"Provide valid reminder fields to update."},{status:400,headers:noStore});
  }
  try {
    const result=await pool.query(
      `WITH updated AS (
        UPDATE personal_reminders SET title=COALESCE($3,title),notes=COALESCE($4,notes),due_at=COALESCE($5,due_at),timezone=COALESCE($6,timezone),updated_at=now()
        WHERE id=$1 AND owner_id=$2 AND status='pending'
        RETURNING id,title,notes,due_at,timezone,status,recurrence,updated_at
      ), logged AS (
        INSERT INTO activity_events(owner_id,actor_type,event_type,resource_type,resource_id,summary,details)
        SELECT $2,'owner','reminder.updated','reminder',id::text,'Edited reminder: '||title,jsonb_build_object('due_at',due_at,'timezone',timezone) FROM updated
      ) SELECT * FROM updated`,
      [id,owner.ownerId,title,notes,dueAt,timezone]
    );
    if(!result.rowCount) return NextResponse.json({error:"Pending reminder not found."},{status:404,headers:noStore});
    return NextResponse.json({reminder:result.rows[0]},{headers:noStore});
  } catch { return NextResponse.json({error:"Reminder could not be updated."},{status:503,headers:noStore}); }
}

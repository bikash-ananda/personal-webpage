import { NextResponse } from "next/server";
import { pool } from "@/lib/auth";
import { getOwnerContext, hasTrustedMutationOrigin } from "@/lib/server/owner";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "private, no-store, max-age=0" };
function validTimezone(value:string) { try { new Intl.DateTimeFormat("en",{timeZone:value}); return true; } catch { return false; } }
function validRecurrence(value:unknown): value is Record<string,unknown> {
  if(!value||typeof value!=="object"||Array.isArray(value)) return false;
  const v=value as Record<string,unknown>;
  if(!["daily","weekly","monthly"].includes(String(v.frequency))||!Number.isInteger(v.interval)||Number(v.interval)<1||Number(v.interval)>52) return false;
  if(v.frequency==="weekly"&&(!Array.isArray(v.weekdays)||v.weekdays.length<1||v.weekdays.length>7||v.weekdays.some(d=>!Number.isInteger(d)||Number(d)<1||Number(d)>7))) return false;
  return Object.keys(v).every(k=>["frequency","interval","weekdays"].includes(k));
}
export async function GET() {
  const owner=await getOwnerContext();
  if(!owner.ok) return NextResponse.json({error:owner.error},{status:owner.status,headers:noStore});
  try { const result=await pool.query("SELECT id,title,description,timezone,recurrence,is_active,created_at,updated_at FROM personal_routines WHERE owner_id=$1 ORDER BY created_at DESC LIMIT 100",[owner.ownerId]); return NextResponse.json({routines:result.rows},{headers:noStore}); }
  catch { return NextResponse.json({error:"Routine storage is unavailable."},{status:503,headers:noStore}); }
}
export async function POST(request:Request) {
  if(!hasTrustedMutationOrigin(request)) return NextResponse.json({error:"Request origin is not allowed."},{status:403,headers:noStore});
  const owner=await getOwnerContext();
  if(!owner.ok) return NextResponse.json({error:owner.error},{status:owner.status,headers:noStore});
  let input:Record<string,unknown>;
  try { const body=await request.json(); if(!body||typeof body!=="object"||Array.isArray(body)) throw new Error(); input=body as Record<string,unknown>; } catch { return NextResponse.json({error:"A valid JSON body is required."},{status:400,headers:noStore}); }
  const title=typeof input.title==="string"?input.title.trim():"";
  const description=typeof input.description==="string"?input.description:"";
  const timezone=typeof input.timezone==="string"?input.timezone:"Asia/Kathmandu";
  const recurrence=input.recurrence;
  if(!title||title.length>200||description.length>5000||!validTimezone(timezone)||!validRecurrence(recurrence)) return NextResponse.json({error:"Routine details, timezone or recurrence are invalid."},{status:400,headers:noStore});
  try {
    const result=await pool.query(
      `WITH created AS (INSERT INTO personal_routines(owner_id,title,description,timezone,recurrence) VALUES($1,$2,$3,$4,$5::jsonb) RETURNING id,title,description,timezone,recurrence,is_active,created_at,updated_at),
      logged AS (INSERT INTO activity_events(owner_id,actor_type,event_type,resource_type,resource_id,summary,details) SELECT $1,'owner','routine.created','routine',id::text,'Created routine: '||title,jsonb_build_object('timezone',timezone,'recurrence',recurrence) FROM created)
      SELECT * FROM created`,
      [owner.ownerId,title,description,timezone,JSON.stringify(recurrence)]
    );
    return NextResponse.json({routine:result.rows[0]},{status:201,headers:noStore});
  } catch { return NextResponse.json({error:"Routine could not be saved."},{status:503,headers:noStore}); }
}

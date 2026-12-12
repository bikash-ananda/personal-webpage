import { NextResponse } from "next/server";
import { pool } from "@/lib/auth";
import { getOwnerContext, hasTrustedMutationOrigin } from "@/lib/server/owner";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "private, no-store, max-age=0" };
function validDate(value:unknown): value is string { return value===null || value===undefined || value==="" || (typeof value==="string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value+"T00:00:00Z"))); }
export async function GET() {
  const owner=await getOwnerContext();
  if(!owner.ok) return NextResponse.json({error:owner.error},{status:owner.status,headers:noStore});
  try { const result=await pool.query("SELECT id,title,description,status,target_value,current_value,unit,target_date,created_at,updated_at FROM personal_goals WHERE owner_id=$1 ORDER BY target_date NULLS LAST,updated_at DESC LIMIT 100",[owner.ownerId]); return NextResponse.json({goals:result.rows},{headers:noStore}); }
  catch { return NextResponse.json({error:"Goal storage is unavailable."},{status:503,headers:noStore}); }
}
export async function POST(request:Request) {
  if(!hasTrustedMutationOrigin(request)) return NextResponse.json({error:"Request origin is not allowed."},{status:403,headers:noStore});
  const owner=await getOwnerContext();
  if(!owner.ok) return NextResponse.json({error:owner.error},{status:owner.status,headers:noStore});
  let input:Record<string,unknown>;
  try { const body=await request.json(); if(!body||typeof body!=="object"||Array.isArray(body)) throw new Error(); input=body as Record<string,unknown>; } catch { return NextResponse.json({error:"A valid JSON body is required."},{status:400,headers:noStore}); }
  const title=typeof input.title==="string"?input.title.trim():"";
  const description=typeof input.description==="string"?input.description:"";
  const target=input.targetValue==null||input.targetValue===""?null:Number(input.targetValue);
  const current=input.currentValue==null||input.currentValue===""?0:Number(input.currentValue);
  const unit=typeof input.unit==="string"?input.unit.trim():"";
  const targetDate=input.targetDate==null||input.targetDate===""?null:input.targetDate;
  if(!title||title.length>240||description.length>10000|| (target!==null&&(!Number.isFinite(target)||target<0)) || !Number.isFinite(current)||current<0||unit.length>40||!validDate(targetDate)) return NextResponse.json({error:"Goal details or target date are invalid."},{status:400,headers:noStore});
  try {
    const result=await pool.query(
      `WITH created AS (INSERT INTO personal_goals(owner_id,title,description,target_value,current_value,unit,target_date) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,title,description,status,target_value,current_value,unit,target_date,created_at,updated_at),
      logged AS (INSERT INTO activity_events(owner_id,actor_type,event_type,resource_type,resource_id,summary,details) SELECT $1,'owner','goal.created','goal',id::text,'Created goal: '||title,jsonb_build_object('target_value',target_value,'target_date',target_date) FROM created)
      SELECT * FROM created`,
      [owner.ownerId,title,description,target,current,unit,targetDate]
    );
    return NextResponse.json({goal:result.rows[0]},{status:201,headers:noStore});
  } catch { return NextResponse.json({error:"Goal could not be saved."},{status:503,headers:noStore}); }
}
export async function PATCH(request:Request) {
  if(!hasTrustedMutationOrigin(request)) return NextResponse.json({error:"Request origin is not allowed."},{status:403,headers:noStore});
  const owner=await getOwnerContext();
  if(!owner.ok) return NextResponse.json({error:owner.error},{status:owner.status,headers:noStore});
  let input:Record<string,unknown>;
  try { const body=await request.json(); if(!body||typeof body!=="object"||Array.isArray(body)) throw new Error(); input=body as Record<string,unknown>; } catch { return NextResponse.json({error:"A valid JSON body is required."},{status:400,headers:noStore}); }
  const id=typeof input.id==="string"?input.id:"";
  const status=typeof input.status==="string"?input.status:null;
  const current=input.currentValue===undefined?null:Number(input.currentValue);
  if(!/^[0-9a-f-]{36}$/i.test(id)||(status!==null&&!["active","paused","completed","archived"].includes(status))||(current!==null&&(!Number.isFinite(current)||current<0))) return NextResponse.json({error:"Goal update is invalid."},{status:400,headers:noStore});
  try {
    const result=await pool.query(
      `WITH updated AS (UPDATE personal_goals SET status=COALESCE($3,status),current_value=COALESCE($4,current_value),updated_at=now() WHERE id=$1 AND owner_id=$2 RETURNING id,title,status,current_value,target_value,unit,target_date),
      logged AS (INSERT INTO activity_events(owner_id,actor_type,event_type,resource_type,resource_id,summary,details) SELECT $2,'owner','goal.updated','goal',id::text,'Updated goal: '||title,jsonb_build_object('status',status,'current_value',current_value) FROM updated)
      SELECT * FROM updated`,
      [id,owner.ownerId,status,current]
    );
    if(!result.rowCount) return NextResponse.json({error:"Goal not found."},{status:404,headers:noStore});
    return NextResponse.json({goal:result.rows[0]},{headers:noStore});
  } catch { return NextResponse.json({error:"Goal could not be updated."},{status:503,headers:noStore}); }
}

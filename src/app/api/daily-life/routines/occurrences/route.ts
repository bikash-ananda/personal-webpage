import { NextResponse } from "next/server";
import { pool } from "@/lib/auth";
import { getOwnerContext, hasTrustedMutationOrigin } from "@/lib/server/owner";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "private, no-store, max-age=0" };
export async function POST(request:Request) {
  if(!hasTrustedMutationOrigin(request)) return NextResponse.json({error:"Request origin is not allowed."},{status:403,headers:noStore});
  const owner=await getOwnerContext();
  if(!owner.ok) return NextResponse.json({error:owner.error},{status:owner.status,headers:noStore});
  let input:Record<string,unknown>;
  try { const body=await request.json(); if(!body||typeof body!=="object"||Array.isArray(body)) throw new Error(); input=body as Record<string,unknown>; } catch { return NextResponse.json({error:"A valid JSON body is required."},{status:400,headers:noStore}); }
  const routineId=typeof input.routineId==="string"?input.routineId:"";
  const date=typeof input.localDate==="string"?input.localDate:"";
  const status=typeof input.status==="string"?input.status:"completed";
  const note=typeof input.note==="string"?input.note:"";
  if(!/^[0-9a-f-]{36}$/i.test(routineId)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date+"T00:00:00Z"))||!["completed","skipped"].includes(status)||note.length>2000) return NextResponse.json({error:"Routine occurrence details are invalid."},{status:400,headers:noStore});
  try {
    const result=await pool.query(
      `WITH saved AS (
        INSERT INTO routine_occurrences(routine_id,owner_id,local_date,status,note,completed_at)
        SELECT r.id,$2,$3,$4,$5,now() FROM personal_routines r WHERE r.id=$1 AND r.owner_id=$2 AND r.is_active=true
        ON CONFLICT(routine_id,local_date) DO UPDATE SET status=EXCLUDED.status,note=EXCLUDED.note,completed_at=now()
        RETURNING id,routine_id,local_date,status,note,completed_at
      ), logged AS (
        INSERT INTO activity_events(owner_id,actor_type,event_type,resource_type,resource_id,summary,details)
        SELECT $2,'owner','routine.checked_in','routine',routine_id::text,'Recorded routine: '||status,jsonb_build_object('local_date',local_date,'status',status) FROM saved
      ) SELECT * FROM saved`,
      [routineId,owner.ownerId,date,status,note]
    );
    if(!result.rowCount) return NextResponse.json({error:"Active routine not found."},{status:404,headers:noStore});
    return NextResponse.json({occurrence:result.rows[0]},{status:201,headers:noStore});
  } catch { return NextResponse.json({error:"Routine check-in could not be saved."},{status:503,headers:noStore}); }
}

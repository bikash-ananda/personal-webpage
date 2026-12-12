import { NextResponse } from "next/server";
import { pool } from "@/lib/auth";
import { getOwnerContext, hasTrustedMutationOrigin } from "@/lib/server/owner";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "private, no-store, max-age=0" };
const contentTypes = ["note", "document", "url", "conversation", "research", "file"] as const;
const sensitivities = ["normal", "private", "sensitive", "restricted"] as const;
type KnowledgeInput = {
  title: string;
  body: string;
  contentType: typeof contentTypes[number];
  sourceUri: string | null;
  sensitivity: typeof sensitivities[number];
  tags: string[];
  projectId: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function parseInput(value: unknown, partial = false): { data?: Partial<KnowledgeInput>; error?: string } {
  if (!isRecord(value)) return { error: "A valid knowledge record is required." };
  const data: Partial<KnowledgeInput> = {};
  if (!partial || Object.hasOwn(value, "title")) {
    const title = typeof value.title === "string" ? value.title.trim() : "";
    if (!title || title.length > 300) return { error: "Title is required and must be at most 300 characters." };
    data.title = title;
  }
  if (!partial || Object.hasOwn(value, "body")) {
    if (typeof value.body !== "string" || value.body.length > 100000) return { error: "Body must be text of at most 100,000 characters." };
    data.body = value.body;
  }
  if (!partial || Object.hasOwn(value, "contentType")) {
    if (typeof value.contentType !== "string" || !contentTypes.includes(value.contentType as typeof contentTypes[number])) return { error: "Unsupported content type." };
    data.contentType = value.contentType as KnowledgeInput["contentType"];
  }
  if (!partial || Object.hasOwn(value, "sensitivity")) {
    if (typeof value.sensitivity !== "string" || !sensitivities.includes(value.sensitivity as typeof sensitivities[number])) return { error: "Unsupported sensitivity level." };
    data.sensitivity = value.sensitivity as KnowledgeInput["sensitivity"];
  }
  if (!partial || Object.hasOwn(value, "sourceUri")) {
    const sourceUri = (!partial && !Object.hasOwn(value, "sourceUri")) || value.sourceUri === null || value.sourceUri === "" ? null : value.sourceUri;
    if (sourceUri !== null) {
      if (typeof sourceUri !== "string" || sourceUri.length > 2048) return { error: "Source URL must be at most 2,048 characters." };
      try {
        const url = new URL(sourceUri);
        if (url.protocol !== "https:" && url.protocol !== "http:") return { error: "Source URL must use HTTP or HTTPS." };
      } catch { return { error: "Source URL must be a valid HTTP or HTTPS URL." }; }
    }
    data.sourceUri = sourceUri as string | null;
  }
  if (!partial || Object.hasOwn(value, "tags")) {
    const tags = value.tags === undefined && !partial ? [] : value.tags;
    if (!Array.isArray(tags) || tags.length > 20 || tags.some((tag) => typeof tag !== "string" || !tag.trim() || tag.trim().length > 40)) {
      return { error: "Tags must contain at most 20 non-empty labels of up to 40 characters each." };
    }
    data.tags = [...new Set(tags.map((tag: string) => tag.trim().toLowerCase()))];
  }
  if (!partial || Object.hasOwn(value, "projectId")) {
    const projectId = (!partial && !Object.hasOwn(value, "projectId")) || value.projectId === null || value.projectId === "" ? null : value.projectId;
    if (projectId !== null && (typeof projectId !== "string" || !/^[0-9a-f-]{36}$/i.test(projectId))) return { error: "Project ID is invalid." };
    data.projectId = projectId as string | null;
  }
  return { data };
}

async function projectBelongsToOwner(projectId: string | null, ownerId: string): Promise<boolean> {
  if (!projectId) return true;
  const result = await pool.query("SELECT 1 FROM personal_projects WHERE id=$1 AND owner_id=$2 AND archived_at IS NULL", [projectId, ownerId]);
  return Boolean(result.rowCount);
}

export async function GET(request: Request) {
  const owner = await getOwnerContext();
  if (!owner.ok) return NextResponse.json({ error: owner.error }, { status: owner.status, headers: noStore });
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim();
  const tag = (url.searchParams.get("tag") || "").trim().toLowerCase();
  const projectId = (url.searchParams.get("projectId") || "").trim();
  const rawLimit = url.searchParams.get("limit");
  const rawOffset = url.searchParams.get("offset");
  const validInteger = (value: string | null) => value === null || /^\\d+$/.test(value);
  if (q.length > 200 || tag.length > 40 || (projectId && !/^[0-9a-f-]{36}$/i.test(projectId))
      || !validInteger(rawLimit) || !validInteger(rawOffset)) {
    return NextResponse.json({ error: "Search filters are invalid or too long." }, { status: 400, headers: noStore });
  }
  const requestedLimit = rawLimit === null ? 30 : Number(rawLimit);
  const requestedOffset = rawOffset === null ? 0 : Number(rawOffset);
  if (!Number.isSafeInteger(requestedLimit) || !Number.isSafeInteger(requestedOffset)) {
    return NextResponse.json({ error: "Pagination values must be safe integers." }, { status: 400, headers: noStore });
  }
  const limit = Math.min(100, Math.max(1, requestedLimit));
  const offset = Math.min(10000, Math.max(0, requestedOffset));
  try {
    const result = await pool.query(
      `SELECT id, project_id, title, body, content_type, source_uri, sensitivity, provenance, tags, created_at, updated_at
       FROM personal_knowledge
       WHERE owner_id=$1 AND deleted_at IS NULL
         AND ($2='' OR title ILIKE '%' || $2 || '%' OR body ILIKE '%' || $2 || '%')
         AND ($3='' OR $3=ANY(tags))
         AND ($4::uuid IS NULL OR project_id=$4::uuid)
       ORDER BY updated_at DESC
       LIMIT $5 OFFSET $6`,
      [owner.ownerId, q, tag, projectId || null, limit, offset]
    );
    return NextResponse.json({ items: result.rows, limit, offset }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "Knowledge storage is unavailable. Confirm the Personal OS database migration is applied." }, { status: 503, headers: noStore });
  }
}

export async function POST(request: Request) {
  if (!hasTrustedMutationOrigin(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403, headers: noStore });
  const owner = await getOwnerContext();
  if (!owner.ok) return NextResponse.json({ error: owner.error }, { status: owner.status, headers: noStore });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "A valid JSON request body is required." }, { status: 400, headers: noStore }); }
  const parsed = parseInput(body);
  if (!parsed.data) return NextResponse.json({ error: parsed.error }, { status: 400, headers: noStore });
  const item = parsed.data as KnowledgeInput;
  try {
    if (!(await projectBelongsToOwner(item.projectId, owner.ownerId))) return NextResponse.json({ error: "Project not found." }, { status: 404, headers: noStore });
    const result = await pool.query(
      `WITH created AS (
         INSERT INTO personal_knowledge (owner_id, project_id, title, body, content_type, source_uri, sensitivity, tags, provenance)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,jsonb_build_object('created_via','owner_workspace'))
         RETURNING id, project_id, title, body, content_type, source_uri, sensitivity, provenance, tags, created_at, updated_at
       ), logged AS (
         INSERT INTO activity_events (owner_id,actor_type,event_type,resource_type,resource_id,summary,details)
         SELECT $1,'owner','knowledge.created','knowledge',id::text,'Saved a personal knowledge item',
                jsonb_build_object('content_type',content_type,'sensitivity',sensitivity,'project_id',project_id,'tag_count',cardinality(tags))
         FROM created
       ) SELECT * FROM created`,
      [owner.ownerId,item.projectId,item.title,item.body,item.contentType,item.sourceUri,item.sensitivity,item.tags]
    );
    return NextResponse.json({ item: result.rows[0] }, { status: 201, headers: noStore });
  } catch {
    return NextResponse.json({ error: "Knowledge item could not be saved." }, { status: 503, headers: noStore });
  }
}

export async function PATCH(request: Request) {
  if (!hasTrustedMutationOrigin(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403, headers: noStore });
  const owner = await getOwnerContext();
  if (!owner.ok) return NextResponse.json({ error: owner.error }, { status: owner.status, headers: noStore });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "A valid JSON request body is required." }, { status: 400, headers: noStore }); }
  if (!isRecord(body) || typeof body.id !== "string" || !/^[0-9a-f-]{36}$/i.test(body.id)) return NextResponse.json({ error: "A valid knowledge item ID is required." }, { status: 400, headers: noStore });
  const parsed = parseInput(body, true);
  if (!parsed.data || Object.keys(parsed.data).length === 0) return NextResponse.json({ error: parsed.error || "At least one field to update is required." }, { status: 400, headers: noStore });
  const fields: Array<[keyof KnowledgeInput, string]> = [
    ["title","title"],["body","body"],["contentType","content_type"],["sourceUri","source_uri"],
    ["sensitivity","sensitivity"],["tags","tags"],["projectId","project_id"]
  ];
  try {
    if (Object.hasOwn(parsed.data,"projectId") && !(await projectBelongsToOwner(parsed.data.projectId ?? null,owner.ownerId))) return NextResponse.json({ error: "Project not found." }, { status: 404, headers: noStore });
    const values: unknown[] = [body.id,owner.ownerId];
    const assignments = fields.filter(([key])=>Object.hasOwn(parsed.data!,key)).map(([key,column])=>{
      values.push(parsed.data![key]);
      return `${column}=$${values.length}`;
    });
    assignments.push("updated_at=now()");
    const result = await pool.query(
      `WITH updated AS (
         UPDATE personal_knowledge SET ${assignments.join(",")}
         WHERE id=$1 AND owner_id=$2 AND deleted_at IS NULL
         RETURNING id,project_id,title,body,content_type,source_uri,sensitivity,provenance,tags,created_at,updated_at
       ), logged AS (
         INSERT INTO activity_events (owner_id,actor_type,event_type,resource_type,resource_id,summary,details)
         SELECT $2,'owner','knowledge.updated','knowledge',id::text,'Updated a personal knowledge item',
                jsonb_build_object('content_type',content_type,'sensitivity',sensitivity)
         FROM updated
       ) SELECT * FROM updated`,
      values
    );
    if (!result.rowCount) return NextResponse.json({ error: "Knowledge item not found." }, { status: 404, headers: noStore });
    return NextResponse.json({ item: result.rows[0] }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "Knowledge item could not be updated." }, { status: 503, headers: noStore });
  }
}

export async function DELETE(request: Request) {
  if (!hasTrustedMutationOrigin(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403, headers: noStore });
  const owner = await getOwnerContext();
  if (!owner.ok) return NextResponse.json({ error: owner.error }, { status: owner.status, headers: noStore });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "A valid JSON request body is required." }, { status: 400, headers: noStore }); }
  if (!isRecord(body) || typeof body.id !== "string" || !/^[0-9a-f-]{36}$/i.test(body.id)) return NextResponse.json({ error: "A valid knowledge item ID is required." }, { status: 400, headers: noStore });
  try {
    const result = await pool.query(
      `WITH removed AS (
         UPDATE personal_knowledge SET deleted_at=now(),updated_at=now()
         WHERE id=$1 AND owner_id=$2 AND deleted_at IS NULL
         RETURNING id
       ), logged AS (
         INSERT INTO activity_events (owner_id,actor_type,event_type,resource_type,resource_id,summary)
         SELECT $2,'owner','knowledge.archived','knowledge',id::text,'Archived a personal knowledge item' FROM removed
       ) SELECT id FROM removed`,
      [body.id,owner.ownerId]
    );
    if (!result.rowCount) return NextResponse.json({ error: "Knowledge item not found." }, { status: 404, headers: noStore });
    return NextResponse.json({ success: true }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "Knowledge item could not be archived." }, { status: 503, headers: noStore });
  }
}

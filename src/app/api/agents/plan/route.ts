import { NextResponse } from "next/server";
import { pool } from "@/lib/auth";
import { getOwnerContext, hasTrustedMutationOrigin } from "@/lib/server/owner";
import { getAgent } from "@/lib/agents/registry";
import { evaluateToolRequest } from "@/lib/agents/runtime";
import { createAiChatCompletion } from "@/lib/ai/provider-gateway";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "private, no-store, max-age=0" };

type ProposedTask = { title: string; description: string; priority: "low" | "medium" | "high" | "critical"; due_in_days: number | null };

function parsePlan(content: string): ProposedTask[] {
  const normalized = content.trim().replace(/^\x60{3}(?:json)?\s*/i, "").replace(/\s*\x60{3}$/, "");
  const parsed = JSON.parse(normalized) as { tasks?: unknown };
  if (!Array.isArray(parsed.tasks) || parsed.tasks.length < 1 || parsed.tasks.length > 12) {
    throw new Error("The model did not return a valid task list (1 to 12 tasks required).");
  }
  return parsed.tasks.map((raw) => {
    if (!raw || typeof raw !== "object") throw new Error("Invalid task in generated plan.");
    const item = raw as Record<string, unknown>;
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const description = typeof item.description === "string" ? item.description.trim() : "";
    const priority = ["low", "medium", "high", "critical"].includes(String(item.priority)) ? item.priority as ProposedTask["priority"] : "medium";
    const due = typeof item.due_in_days === "number" && Number.isInteger(item.due_in_days) ? Math.max(0, Math.min(365, item.due_in_days)) : null;
    if (!title || title.length > 300 || description.length > 3000) throw new Error("A generated task exceeded validation limits.");
    return { title, description, priority, due_in_days: due };
  });
}

export async function POST(request: Request) {
  if (!hasTrustedMutationOrigin(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403, headers: noStore });
  const owner = await getOwnerContext();
  if (!owner.ok) return NextResponse.json({ error: owner.error }, { status: owner.status, headers: noStore });

  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "A valid JSON request body is required." }, { status: 400, headers: noStore }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Describe the work you want planned." }, { status: 400, headers: noStore });

  const input = body as Record<string, unknown>;
  const brief = typeof input.brief === "string" ? input.brief.trim() : "";
  const agentKey = typeof input.agentKey === "string" ? input.agentKey : "chief_of_staff";
  const agent = getAgent(agentKey);
  if (!agent) return NextResponse.json({ error: "Unknown specialist agent." }, { status: 400, headers: noStore });
  if (!brief || brief.length > 5000) return NextResponse.json({ error: "A work brief is required (maximum 5000 characters)." }, { status: 400, headers: noStore });

  const policy = evaluateToolRequest({ ownerId: owner.ownerId, agentKey: agent.key, toolKey: "task_propose", target: "owner_workspace", args: { brief } });
  if (policy.outcome !== "allow") return NextResponse.json({ error: "This specialist is not permitted to propose tasks.", decision: policy }, { status: 403, headers: noStore });

  let runId: string | null = null;
  try {
    // Give the Project Manager real owner-scoped context instead of asking it to plan blindly.
    const [projectsResult, tasksResult] = await Promise.all([
      pool.query(
        `SELECT id, name, summary, status, priority, updated_at
         FROM personal_projects WHERE owner_id=$1 AND archived_at IS NULL
         ORDER BY CASE status WHEN 'active' THEN 0 WHEN 'planned' THEN 1 ELSE 2 END, updated_at DESC
         LIMIT 20`,
        [owner.ownerId],
      ),
      pool.query(
        `SELECT t.title, t.description, t.status, t.priority, t.due_at, p.name AS project_name
         FROM personal_tasks t
         LEFT JOIN personal_projects p ON p.id=t.project_id AND p.owner_id=t.owner_id
         WHERE t.owner_id=$1 AND t.status NOT IN ('done','cancelled')
         ORDER BY CASE t.priority WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END,
                  t.due_at ASC NULLS LAST, t.updated_at DESC
         LIMIT 30`,
        [owner.ownerId],
      ),
    ]);
    const projectContext = projectsResult.rows.map((project) => ({
      id: project.id, name: project.name, summary: String(project.summary || "").slice(0, 500),
      status: project.status, priority: project.priority,
    }));
    const taskContext = tasksResult.rows.map((task) => ({
      title: task.title, description: String(task.description || "").slice(0, 350),
      status: task.status, priority: task.priority, due_at: task.due_at, project_name: task.project_name,
    }));

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [owner.ownerId]);
      const usage = await client.query("SELECT count(*)::int AS count FROM agent_runs WHERE owner_id=$1 AND created_at>now()-interval '1 hour'", [owner.ownerId]);
      if (usage.rows[0].count >= 10) {
        await client.query("ROLLBACK");
        return NextResponse.json({ error: "Planning limit reached. Try again later." }, { status: 429, headers: noStore });
      }
      const run = await client.query(
        "INSERT INTO agent_runs(owner_id,agent_key,task,status,autonomy_tier,input) VALUES($1,$2,$3,'running',1,$4::jsonb) RETURNING id",
        [owner.ownerId, agent.key, brief, JSON.stringify({ brief, agent: agent.name, toolKey: "task_propose", context: { projectCount: projectContext.length, openTaskCount: taskContext.length } })],
      );
      runId = run.rows[0].id as string;
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw error;
    } finally { client.release(); }

    const system = "You are " + agent.name + " for a private Personal AI OS. Mission: " + agent.mission +
      ". You receive a snapshot of the owner's real projects and unfinished tasks. Use it to avoid duplicate work, identify relevant project context and order the next steps. Do not invent project names, statuses, completed work or deadlines. If the context is empty, say so in task descriptions where relevant. Return only JSON with shape {\"tasks\":[{\"title\":\"...\",\"description\":\"...\",\"priority\":\"low|medium|high|critical\",\"due_in_days\":number|null}]}. Create 3 to 8 practical, ordered tasks. This is a proposal only: do not claim to execute tools, contact people, modify files or deploy anything. The owner must approve before tasks are saved.";
    const completion = await createAiChatCompletion({
      messages: [
        { role: "system", content: system },
        { role: "user", content: JSON.stringify({ workBrief: brief, currentProjects: projectContext, unfinishedTasks: taskContext }) },
      ],
      timeoutMs: 45000,
    });
    const tasks = parsePlan(completion.content);
    await pool.query(
      "UPDATE agent_runs SET status='succeeded',output=$2::jsonb,finished_at=now() WHERE id=$1 AND owner_id=$3",
      [runId, JSON.stringify({ tasks, context: { projects: projectContext, unfinishedTasks: taskContext } }), owner.ownerId],
    );
    return NextResponse.json({
      runId, agent: agent.name, provider: completion.provider, model: completion.model,
      context: { projectsReviewed: projectContext.length, unfinishedTasksReviewed: taskContext.length },
      tasks,
    }, { headers: noStore });
  } catch (error) {
    if (runId) await pool.query(
      "UPDATE agent_runs SET status='failed',error_code='planning_failed',finished_at=now() WHERE id=$1 AND owner_id=$2",
      [runId, owner.ownerId],
    ).catch(() => undefined);
    const message = error instanceof Error ? error.message : "Agent planning failed.";
    return NextResponse.json({ error: message }, { status: 503, headers: noStore });
  }
}

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
const { Pool } = require("pg");
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
let owner = { ok: true, ownerId: "owner-a" };
const filename = new URL("../src/app/api/knowledge/route.ts", import.meta.url).pathname;
const source = await readFile(filename, "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  fileName: filename,
}).outputText;
const NextResponse = { json: (body, options = {}) => ({ body, status: options.status ?? 200, headers: options.headers ?? {} }) };
const moduleObject = { exports: {} };
const localRequire = (specifier) => {
  if (specifier === "next/server") return { NextResponse };
  if (specifier === "@/lib/auth") return { pool };
  if (specifier === "@/lib/server/owner") return {
    getOwnerContext: async () => owner,
    hasTrustedMutationOrigin: (request) => request.headers.get("origin") === "https://bikashbhattarai.com.np",
  };
  return require(specifier);
};
const wrapper = vm.runInThisContext("(function(exports, require, module) { " + compiled + "\n})", { filename });
wrapper(moduleObject.exports, localRequire, moduleObject);
const api = moduleObject.exports;
const request = (method, body, query = "", origin = "https://bikashbhattarai.com.np") => new Request(
  "https://bikashbhattarai.com.np/api/knowledge" + query,
  { method, headers: { "content-type": "application/json", origin }, body: body === undefined ? undefined : JSON.stringify(body) }
);

try {
  await pool.query('INSERT INTO "user"(id) VALUES ($1),($2) ON CONFLICT DO NOTHING', ["owner-a","owner-b"]);
  owner = { ok: false, status: 401, error: "Authentication required." };
  assert.equal((await api.GET(request("GET"))).status, 401);

  owner = { ok: true, ownerId: "owner-a" };
  const projectA = (await pool.query(
    "INSERT INTO personal_projects(owner_id,name) VALUES($1,$2) RETURNING id", ["owner-a","Robotics"]
  )).rows[0].id;
  const projectB = (await pool.query(
    "INSERT INTO personal_projects(owner_id,name) VALUES($1,$2) RETURNING id", ["owner-b","Private project"]
  )).rows[0].id;

  assert.equal((await api.POST(request("POST", { title: "   ", body: "" }))).status, 400, "blank title rejected");
  assert.equal((await api.POST(request("POST", {
    title: "Bad URL", body: "", contentType: "url", sensitivity: "normal", sourceUri: "javascript:alert(1)"
  }))).status, 400, "unsafe URL protocol rejected");
  assert.equal((await api.POST(request("POST", {
    title: "Foreign project", body: "", contentType: "note", sensitivity: "normal", projectId: projectB
  }))).status, 404, "cross-owner project association rejected");
  assert.equal((await api.POST(request("POST", { title: "No origin", body: "" }, "", "https://attacker.example"))).status, 403, "untrusted mutation origin rejected");

  const created = await api.POST(request("POST", {
    title: "Robotics learning notes", body: "ESP32 motor control research",
    contentType: "note", sensitivity: "private", tags: ["robotics","learning"], projectId: projectA
  }));
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const id = created.body.item.id;
  assert.ok(id);

  const listed = await api.GET(request("GET", undefined, "?q=ESP32&tag=robotics"));
  assert.equal(listed.status, 200);
  assert.equal(listed.body.items.length, 1);
  assert.equal(listed.body.items[0].id, id);
  assert.equal((await api.GET(request("GET", undefined, "?projectId="+projectA))).body.items.length, 1, "project filter returns matching record");
  assert.equal((await api.GET(request("GET", undefined, "?projectId="+projectB))).body.items.length, 0, "foreign project filter cannot expose records");
  const bounded = await api.GET(request("GET", undefined, "?limit=1000&offset=0"));
  assert.equal(bounded.body.limit, 100, "page size is capped");
  assert.equal((await api.GET(request("GET", undefined, "?limit=2x"))).status, 400, "malformed pagination is rejected");
  assert.equal((await api.GET(request("GET", undefined, "?offset=999999999999999999999"))).status, 400, "unsafe pagination integer is rejected");
  assert.equal((await api.GET(request("GET", undefined, "?projectId=not-a-uuid"))).status, 400, "invalid project filter is rejected");

  owner = { ok: true, ownerId: "owner-b" };
  assert.equal((await api.GET(request("GET"))).body.items.length, 0, "another owner must not read this item");
  assert.equal((await api.PATCH(request("PATCH", { id, title: "stolen update" }))).status, 404, "another owner must not update this item");
  assert.equal((await api.DELETE(request("DELETE", { id }))).status, 404, "another owner must not archive this item");

  owner = { ok: true, ownerId: "owner-a" };
  const updated = await api.PATCH(request("PATCH", { id, title: "Updated robotics notes" }));
  assert.equal(updated.status, 200, JSON.stringify(updated.body));
  assert.equal(updated.body.item.title, "Updated robotics notes");

  const events = await pool.query(
    "SELECT event_type FROM activity_events WHERE owner_id=$1 AND resource_id=$2 ORDER BY id",
    ["owner-a",id]
  );
  assert.deepEqual(events.rows.map(row=>row.event_type), ["knowledge.created","knowledge.updated"]);

  assert.equal((await api.DELETE(request("DELETE", { id }))).status, 200);
  assert.equal((await api.GET(request("GET"))).body.items.length, 0, "soft-deleted knowledge must be hidden");
  const archived = await pool.query(
    "SELECT event_type FROM activity_events WHERE owner_id=$1 AND resource_id=$2 ORDER BY id",
    ["owner-a",id]
  );
  assert.deepEqual(archived.rows.map(row=>row.event_type), ["knowledge.created","knowledge.updated","knowledge.archived"]);
  console.log("Personal Knowledge PostgreSQL integration tests passed.");
} finally {
  await pool.end();
}

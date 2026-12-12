import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
const filename = new URL("../src/app/api/knowledge/route.ts", import.meta.url).pathname;
const source = await readFile(filename, "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  fileName: filename,
}).outputText;

let owner = { ok: true, ownerId: "owner-a" };
let trustedOrigin = true;
const calls = [];
const sample = {
  id: "11111111-1111-4111-8111-111111111111",
  title: "Robotics notes",
  body: "Motor control research",
  content_type: "note",
  sensitivity: "private",
  tags: ["robotics"],
};
const pool = {
  async query(sql, values = []) {
    calls.push({ sql, values });
    if (sql.includes("SELECT 1 FROM personal_projects")) return { rows: [{ "?column?": 1 }], rowCount: 1 };
    if (sql.includes("INSERT INTO personal_knowledge")) return { rows: [sample], rowCount: 1 };
    if (sql.includes("UPDATE personal_knowledge") && sql.includes("deleted_at=now()")) return { rows: [{ id: sample.id }], rowCount: 1 };
    if (sql.includes("UPDATE personal_knowledge")) return { rows: [sample], rowCount: 1 };
    if (sql.includes("SELECT id, project_id, title")) return { rows: [sample], rowCount: 1 };
    return { rows: [], rowCount: 0 };
  },
};
const NextResponse = { json: (body, options = {}) => ({ body, status: options.status ?? 200, headers: options.headers ?? {} }) };
const moduleObject = { exports: {} };
const localRequire = (specifier) => {
  if (specifier === "next/server") return { NextResponse };
  if (specifier === "@/lib/auth") return { pool };
  if (specifier === "@/lib/server/owner") return {
    getOwnerContext: async () => owner,
    hasTrustedMutationOrigin: () => trustedOrigin,
  };
  return require(specifier);
};
const wrapper = vm.runInThisContext("(function(exports, require, module) { " + compiled + "\n})", { filename });
wrapper(moduleObject.exports, localRequire, moduleObject);
const api = moduleObject.exports;
const request = (method, body, url = "https://bikashbhattarai.com.np/api/knowledge") =>
  new Request(url, { method, headers: { "content-type": "application/json", origin: "https://bikashbhattarai.com.np" }, body: body === undefined ? undefined : JSON.stringify(body) });

owner = { ok: false, status: 401, error: "Authentication required." };
assert.equal((await api.GET(request("GET"))).status, 401, "knowledge must reject unauthenticated reads");
owner = { ok: true, ownerId: "owner-a" };
assert.equal((await api.GET(request("GET"))).body.items[0].id, sample.id, "owner can list their knowledge");
assert.equal(calls.at(-1).values[0], "owner-a", "knowledge reads must be owner scoped");

trustedOrigin = false;
assert.equal((await api.POST(request("POST", { title: "Test", body: "" }))).status, 403, "mutations must enforce trusted origin");
trustedOrigin = true;
assert.equal((await api.POST(request("POST", { title: "", body: "" }))).status, 400, "invalid titles must be rejected");
const created = await api.POST(request("POST", {
  title: "Robotics notes", body: "Motor control research", contentType: "note",
  sensitivity: "private", tags: ["Robotics"], projectId: null, sourceUri: null,
}));
assert.equal(created.status, 201, "valid knowledge records should be created");
assert.equal(calls.at(-1).values[0], "owner-a", "knowledge writes must be owner scoped");
assert.match(calls.at(-1).sql, /INSERT INTO activity_events/, "knowledge creation must be journaled");

const updated = await api.PATCH(request("PATCH", { id: sample.id, title: "Updated robotics notes" }));
assert.equal(updated.status, 200, "owner can update a knowledge record");
assert.ok(calls.at(-1).sql.includes("WHERE id=$1 AND owner_id=$2"), "updates must bind both item and owner");
const removed = await api.DELETE(request("DELETE", { id: sample.id }));
assert.equal(removed.status, 200, "owner can soft-delete a knowledge record");
assert.ok(calls.at(-1).sql.includes("deleted_at=now()"), "delete must be reversible soft deletion");
assert.match(calls.at(-1).sql, /INSERT INTO activity_events/, "archive action must be journaled");

console.log("Personal Knowledge API policy tests passed.");

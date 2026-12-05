import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
const root = new URL("../", import.meta.url);

async function loadTypeScript(relativePath, mocks = {}) {
  const filename = new URL(relativePath, root).pathname;
  const source = await readFile(filename, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    fileName: filename,
  }).outputText;
  const compiledModule = { exports: {} };
  const localRequire = (specifier) => {
    if (Object.prototype.hasOwnProperty.call(mocks, specifier)) return mocks[specifier];
    return require(specifier);
  };
  const wrapper = vm.runInThisContext(`(function(exports, require, module, __filename, __dirname) { ${compiled}\n})`, { filename });
  wrapper(compiledModule.exports, localRequire, compiledModule, filename, new URL(".", `file://${filename}`).pathname);
  return compiledModule.exports;
}

const agents = await loadTypeScript("src/lib/agents/registry.ts");
const runtime = await loadTypeScript("src/lib/agents/runtime.ts", {
  "@/lib/agents/registry": agents,
});

const findTool = (key) => runtime.toolRegistry.find((tool) => tool.key === key);

assert.equal(agents.getAgent("chief_of_staff").name, "AI Project Manager", "the first active specialist must be presented as the AI Project Manager");
assert.ok(agents.getAgent("chief_of_staff").tools.includes("project_read"), "the Project Manager must be allowed to read the owner's projects");
assert.ok(agents.getAgent("chief_of_staff").tools.includes("task_read"), "the Project Manager must be allowed to read the owner's tasks");
assert.ok(agents.getAgent("chief_of_staff").tools.includes("task_propose"), "the Project Manager must be allowed to propose tasks");
assert.equal(agents.getAgent("research").name, "AI Research Agent", "the second active specialist must be presented as the AI Research Agent");
assert.ok(agents.getAgent("research").tools.includes("encyclopedia_search"), "the Research Agent must be allowed to discover initial sources");
assert.ok(agents.getAgent("research").tools.includes("knowledge_read"), "the Research Agent must be allowed to retrieve owner research notes");
assert.ok(agents.getAgent("research").tools.includes("knowledge_write"), "the Research Agent may request approval-bound knowledge saves");
const setReady = (key, ready) => {
  const tool = findTool(key);
  tool.enabled = ready;
  tool.implemented = ready;
  return tool;
};

assert.deepEqual(
  runtime.evaluateToolRequest({ ownerId: "owner-1", agentKey: "missing", toolKey: "project_read", target: "owner", args: {} }),
  { outcome: "deny", reason: "unknown_agent" },
  "unknown agents must be denied",
);

assert.deepEqual(
  runtime.evaluateToolRequest({ ownerId: "owner-1", agentKey: "chief_of_staff", toolKey: "github_read", target: "repo:demo", args: {} }),
  { outcome: "deny", reason: "not_allowlisted" },
  "agents must not call tools outside their allowlist",
);

for (const toolKey of ["project_read", "task_read"]) {
  assert.deepEqual(
    runtime.evaluateToolRequest({ ownerId: "owner-1", agentKey: "chief_of_staff", toolKey, target: "owner_workspace", args: {} }),
    { outcome: "allow", reason: "read_only_or_draft" },
    toolKey + " must be executable as a bounded owner-scoped read-only tool",
  );
}
assert.deepEqual(
  runtime.evaluateToolRequest({ ownerId: "owner-1", agentKey: "chief_of_staff", toolKey: "task_propose", target: "owner_workspace", args: { brief: "Prepare a sprint" } }),
  { outcome: "allow", reason: "read_only_or_draft" },
  "Chief of Staff may propose tasks but saving remains separately owner-approved",
);
assert.deepEqual(
  runtime.evaluateToolRequest({ ownerId: "owner-1", agentKey: "communications", toolKey: "draft_create", target: "owner-drafts", args: { title: "Reply", body: "Draft", status: "unsent" } }),
  { outcome: "allow", reason: "read_only_or_draft" },
  "Communications may save private drafts but may not send them",
);
assert.deepEqual(
  runtime.evaluateToolRequest({ ownerId: "owner-1", agentKey: "knowledge", toolKey: "knowledge_read", target: "owner_workspace", args: {} }),
  { outcome: "allow", reason: "read_only_or_draft" },
  "knowledge specialist must be able to retrieve owner-scoped memory",
);
assert.deepEqual(
  runtime.evaluateToolRequest({ ownerId: "owner-1", agentKey: "research", toolKey: "encyclopedia_search", target: "en.wikipedia.org", args: { query: "greenhouse automation" } }),
  { outcome: "allow", reason: "read_only_or_draft" },
  "research specialist must be able to discover public encyclopedia sources",
);
const writeDecision = runtime.evaluateToolRequest({
  ownerId: "owner-1", agentKey: "knowledge", toolKey: "knowledge_write",
  target: "owner-knowledge", args: { title: "Test", body: "Draft" },
});
assert.equal(writeDecision.outcome, "approval_required", "knowledge writes must always require owner approval");
assert.equal(writeDecision.actionDigest.length, 64, "knowledge approval must bind a SHA-256 action digest");

assert.deepEqual(
  runtime.evaluateToolRequest({ ownerId: "owner-1", agentKey: "engineering", toolKey: "github_read", target: "bikash-ananda/personal-webpage", args: {} }),
  { outcome: "allow", reason: "read_only_or_draft" },
  "engineering must be able to read the fixed allowlisted GitHub repository",
);
assert.deepEqual(
  runtime.evaluateToolRequest({ ownerId: "owner-1", agentKey: "chief_of_staff", toolKey: "github_read", target: "bikash-ananda/personal-webpage", args: {} }),
  { outcome: "deny", reason: "not_allowlisted" },
  "Chief of Staff must not gain GitHub access outside its declared tool allowlist",
);
assert.deepEqual(
  runtime.evaluateToolRequest({ ownerId: "owner-1", agentKey: "infrastructure", toolKey: "server_deploy", target: "production", args: {} }),
  { outcome: "deny", reason: "disabled" },
  "high-risk tools must remain disabled until a dedicated approval and execution path exists",
);

const digestA = runtime.createActionDigest({
  ownerId: "owner-1", agentKey: "engineering", toolKey: "github_read",
  target: "repo:demo", args: { path: "src", depth: 2 },
});
const digestB = runtime.createActionDigest({
  ownerId: "owner-1", agentKey: "engineering", toolKey: "github_read",
  target: "repo:demo", args: { depth: 2, path: "src" },
});
assert.equal(digestA, digestB, "object key order must not change the action digest");
assert.notEqual(digestA, runtime.createActionDigest({
  ownerId: "owner-1", agentKey: "engineering", toolKey: "github_read",
  target: "repo:demo", args: { depth: 3, path: "src" },
}), "changing arguments must change the action digest");
assert.notEqual(digestA, runtime.createActionDigest({
  ownerId: "owner-2", agentKey: "engineering", toolKey: "github_read",
  target: "repo:demo", args: { path: "src", depth: 2 },
}), "changing owner identity must change the action digest");

assert.throws(() => runtime.createActionDigest({
  ownerId: "owner-1", agentKey: "engineering", toolKey: "github_read",
  target: "repo:demo", args: { unsafe: new Date() },
}), /plain JSON objects/);
assert.throws(() => runtime.createActionDigest({
  ownerId: "owner-1", agentKey: "engineering", toolKey: "github_read",
  target: "repo:demo", args: { unsafe: Number.NaN },
}), /finite numbers/);
const sparse = [];
sparse.length = 1;
assert.throws(() => runtime.createActionDigest({
  ownerId: "owner-1", agentKey: "engineering", toolKey: "github_read",
  target: "repo:demo", args: sparse,
}), /Sparse arrays/);

const deployment = setReady("server_deploy", true);
try {
  const decision = runtime.evaluateToolRequest({
    ownerId: "owner-1", agentKey: "infrastructure", toolKey: "server_deploy",
    target: "production", args: { service: "personal-os" },
  });
  assert.equal(decision.outcome, "explicit_confirmation_required", "production deployment requires explicit confirmation");
} finally {
  deployment.enabled = false;
  deployment.implemented = false;
}

const actuator = setReady("iot_actuate", true);
try {
  const decision = runtime.evaluateToolRequest({
    ownerId: "owner-1", agentKey: "agriculture_iot", toolKey: "iot_actuate",
    target: "greenhouse:relay-1", args: { state: "on" },
  });
  assert.equal(decision.outcome, "explicit_confirmation_required", "physical actuator changes require explicit confirmation");
} finally {
  actuator.enabled = false;
  actuator.implemented = false;
}

console.log("Agent runtime policy tests passed.");

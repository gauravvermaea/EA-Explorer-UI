// The prototype's checks: node --test  (run from this folder; Node 18 or later, nothing to install).
// The sample data holds together, the master demo project and model are complete, and every demo step goes to a page the
// prototype has and points at something a screen names. Every page is visited by a demo (the rule: every UI function has a
// clickable demo), except the plain lists named in LISTS.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = (f) => readFileSync(join(ROOT, f), "utf8");
const LISTS = ["#/tasks", "#/notifications", "#/demos", "#/model-admin/list"];   // lists with no function of their own

function load() {
  const noop = () => {};
  const ctx = { console, URLSearchParams, setTimeout, Math, JSON, Date, Number, String, Object, Array, Set,
    location: { hash: "#/" }, innerWidth: 1400, innerHeight: 900, addEventListener: noop,
    document: { addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], getElementById: () => ({}) } };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of ["js/data.js", "js/app.js", "js/demos.js"]) vm.runInContext(src(f), ctx, { filename: f });
  return ctx;
}
const W = load();
const D = W.EAX_DATA;

test("three projects and five models, the master demo among them", () => {
  assert.equal(D.projects.length, 3);
  assert.equal(D.models.length, 5);
  assert.ok(D.projects.find((p) => p.name === "Master Demo Project"));
  assert.ok(D.models.find((m) => m.name === "Master Demo Model"));
});

test("the Master Demo Model has every entity type filled in, three or more of each", () => {
  const m = D.models.find((x) => x.name === "Master Demo Model");
  for (const [code, name] of D.TYPES) {
    const n = m.ents.filter((e) => e.type === code).length;
    assert.ok(n >= 3, `${name}: ${n}`);
  }
  assert.ok(m.rels.length >= 100, `${m.rels.length} relationships`);
});

test("the Master Demo Project has every tab filled in", () => {
  const p = D.projects.find((x) => x.name === "Master Demo Project");
  for (const k of ["stakeholders", "questions", "decisions", "tasks", "signoff", "documents"]) assert.ok(p[k].length >= 3, k);
  for (const k of ["purpose", "scope", "constraints", "criteria"]) assert.ok(p.charter[k], k);
  assert.equal(p.phases.length, 10);
  assert.ok(p.phases.some((x) => x.steps.some((s) => s.status === "Done")) && p.phases.some((x) => x.steps.some((s) => s.status === "In progress")));
  assert.equal(p.models.join(","), "m-master");
});

test("every relationship joins two entities of its model, every name is unique within a type", () => {
  for (const m of D.models) {
    const ids = new Set(m.ents.map((e) => e.id));
    for (const r of m.rels) assert.ok(ids.has(r.source) && ids.has(r.target), `${m.name}: ${r.type}`);
    const seen = new Set();
    for (const e of m.ents) { const k = e.type + "|" + e.name; assert.ok(!seen.has(k), `${m.name}: ${k} twice`); seen.add(k); }
    for (const e of m.ents) assert.ok(D.TYPES.some((t) => t[0] === e.type), `${m.name}: unknown type ${e.type}`);
  }
});

test("every project's models exist and point back at it", () => {
  for (const p of D.projects) for (const id of p.models) {
    const m = D.models.find((x) => x.id === id);
    assert.ok(m, `${p.name}: ${id}`);
    assert.equal(m.project, p.id);
  }
});

test("the claims baseline and target differ as the Compare demo says", () => {
  const L = D.models.find((m) => m.id === "m-claims-base"), R = D.models.find((m) => m.id === "m-claims-target");
  const key = (e) => e.type + "|" + e.name; const l = new Set(L.ents.map(key));
  const added = R.ents.filter((e) => !l.has(key(e))).length;
  assert.equal(added, 10);
  assert.match(W.EAX_DEMOS.find((d) => d.id === "compare").steps.map((s) => s.text).join(" "), /Ten new entities/);
});

const routeOf = (hash) => W.EAX.routes.findIndex(([re]) => hash.split("?")[0].match(re));
const demoHashes = () => W.EAX_DEMOS.flatMap((d) => d.steps.map((s) => (typeof s.go === "function" ? s.go() : s.go)).filter(Boolean));

test("every demo step goes to a page the prototype has", () => {
  const ids = new Set();
  for (const d of W.EAX_DEMOS) {
    assert.ok(!ids.has(d.id), `demo ${d.id} twice`); ids.add(d.id);
    assert.ok(d.title && d.summary && d.area && d.steps.length, d.id);
    for (const s of d.steps) {
      assert.ok(s.title && s.text && s.el, `${d.id}: a step without title, text or target`);
      const go = typeof s.go === "function" ? s.go() : s.go;
      if (go) assert.ok(routeOf(go) >= 0, `${d.id}: ${go} is no page`);
    }
  }
});

test("every demo step points at something a screen names (data-demo)", () => {
  const code = src("js/app.js") + src("js/demos.js");
  const dynamic = ["ptab-", "mtab-", "etab-", "report-", "ltab-", "menu-", "demo-"];
  for (const d of W.EAX_DEMOS) for (const s of d.steps) {
    const named = code.includes(`data-demo="${s.el}"`) || code.includes(`dataset.demo = "${s.el}"`) || dynamic.some((p) => s.el.startsWith(p))
      || (["left", "right"].includes(s.el) && code.includes(`pick("${s.el}"`));
    assert.ok(named, `${d.id}: nothing is named ${s.el}`);
  }
});

test("every page is visited by a demo: every UI function has a clickable demo", () => {
  const visited = new Set(demoHashes().map(routeOf));
  const listed = new Set(LISTS.map(routeOf));
  W.EAX.routes.forEach(([re], i) => {
    assert.ok(visited.has(i) || listed.has(i), `no demo goes to ${re}: add one to js/demos.js`);
  });
});

/* EA Explorer UI prototype: every screen, rendered from the sample data in data.js. No server, no build: open index.html.
   Routes are hashes (#/model/m-master/grid/Capability). Changes live in memory; "Reset demo data" puts the sample back.
   Elements a demo points at carry data-demo="..." (demos.js); keep those names when a screen changes. */
(function () {
  "use strict";
  const D = window.EAX_DATA;
  let S = fresh();                                   // the state: a copy of the sample data, changed as you click
  function fresh() { return JSON.parse(JSON.stringify({ models: D.models, projects: D.projects, notifications: D.notifications })); }

  // ---------------------------------------------------------------- helpers
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TYPE = Object.fromEntries(D.TYPES.map(([code, name, layer, attrs]) => [code, { code, name, layer, attrs }]));
  const LAYERS = ["Motivation", "Strategy", "Business", "Application", "Technology", "Implementation"];
  const model = (id) => S.models.find((m) => m.id === id);
  const project = (id) => S.projects.find((p) => p.id === id);
  const entity = (m, id) => m.ents.find((e) => e.id === id);
  const rand = (p) => `${p}-${Math.random().toString(36).slice(2, 8)}`;
  const money = (n) => "R " + Number(n || 0).toLocaleString("en-ZA");
  const today = () => new Date().toISOString().slice(0, 10);
  const pill = (t, k) => `<span class="pill ${k || ""}">${esc(t)}</span>`;
  const statusPill = (s) => pill(s, /Done|Signed|Approved|Answered|Active|Invest/.test(s) ? "ok" : /Waiting|In progress|Building|Open|Tolerate|Draft|Starting/.test(s) ? "warn" : /Retiring|Eliminate|Migrate|High/.test(s) ? "bad" : "");
  const link = (m, e) => `<a href="#/model/${m.id}/entity/${e.id}">${esc(e.name)}</a>`;
  function relsOf(m, e) {
    return m.rels.filter((r) => r.source === e.id || r.target === e.id).map((r) => {
      const out = r.source === e.id; const other = entity(m, out ? r.target : r.source);
      return { r, out, other };
    }).filter((x) => x.other);
  }
  // items that land on the same spot of a chart: each with its place among them (0, 1, 2...), so the chart can set them apart
  function spread(items, key) { const seen = {}; return items.map((x) => { const k = key(x); seen[k] = (seen[k] || 0); return [x, seen[k]++]; }); }
  function toast(t) { document.querySelectorAll(".toast").forEach((x) => x.remove()); const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

  // ---------------------------------------------------------------- the top bar (the same menus as EA Explorer)
  const MENUS = [
    ["Me", [["Home", "#/"], ["My tasks", "#/tasks"], ["Notifications", "#/notifications"], ["Search everything", "#/search"]]],
    ["Architecture Work", [["My projects", "#/work/projects"], ["My models", "#/work/models"], ["-Compare and analyse"],
      ["Compare models", "#/compare"], ["-Libraries"], ["Model library", "#/library"]]],
    ["Model Admin", [["Models", "#/model-admin/list"], ["Add or make a model", "#/model-admin/list?new=1"]]],
    ["Project Admin", [["Projects", "#/project-admin/list"], ["New project", "#/project-admin/list?new=1"]]],
    ["Master demo", [["Master Demo Project", "#/project/p-master"], ["Master Demo Model", "#/model/m-master"],
      ["-In the model"], ["Edit in the grid", "#/model/m-master/grid/Capability"], ["Standard views", "#/model/m-master/views/layered"],
      ["Graph of the model", "#/model/m-master/graph"], ["Reports", "#/model/m-master/reports"]]],
  ];
  function topbar() {
    const menus = MENUS.map(([label, items]) => `<div class="menu" data-demo="menu-${label.toLowerCase().replace(/\s+/g, "-")}"><button>${esc(label)} ▾</button><div class="drop">${
      items.map(([l, h]) => l.startsWith("-") ? `<span class="group">${esc(l.slice(1))}</span>` : `<a href="${h}">${esc(l)}</a>`).join("")}</div></div>`).join("");
    return `<nav class="topbar"><a class="brand" href="#/">EA Explorer <span>UI prototype</span></a>${menus}<span class="spacer"></span>
      <input class="search" data-demo="search" placeholder="Search everything…" onkeydown="if(event.key==='Enter')location.hash='#/search?q='+encodeURIComponent(this.value)">
      <button class="demo-btn" data-demo="demos-button" onclick="location.hash='#/demos'">▶ Demos</button></nav>
      <div class="proto-band">A clickable prototype with sample data (Protea Insurance, invented). Changes stay in this tab only.
        <a href="#" onclick="EAX.reset();return false">Reset demo data</a></div>`;
  }
  document.addEventListener("click", (ev) => {
    const menu = ev.target.closest(".menu");
    document.querySelectorAll(".menu.open").forEach((m) => { if (m !== menu) m.classList.remove("open"); });
    if (menu && ev.target.closest(".menu > button")) menu.classList.toggle("open");
    if (ev.target.closest(".drop a")) menu && menu.classList.remove("open");
  });

  // ---------------------------------------------------------------- modal
  function modal(title, body, actions) {
    const back = document.createElement("div"); back.className = "modal-back";
    back.innerHTML = `<div class="modal" data-demo="modal"><header>${esc(title)}</header><div class="body">${body}</div><footer></footer></div>`;
    const foot = back.querySelector("footer");
    const close = () => back.remove();
    [["Cancel", null], ...actions].forEach(([label, fn, primary]) => {
      const b = document.createElement("button"); b.textContent = label; if (primary) { b.className = "primary"; b.dataset.demo = "modal-ok"; }
      b.onclick = () => { if (!fn || fn(back) !== false) close(); }; foot.appendChild(b);
    });
    back.addEventListener("click", (e) => { if (e.target === back) close(); });
    document.body.appendChild(back); return back;
  }

  // ---------------------------------------------------------------- Home
  function home() {
    const me = S.projects.filter((p) => p.lead === "Gaurav Verma" || p.id !== "p-cloud");
    const tasks = S.projects.flatMap((p) => p.tasks.filter((t) => t.status !== "Done").map((t) => ({ ...t, p })));
    return `<h1>Good afternoon, Gaurav</h1><p class="quiet">Super Admin · Architect · Protea Insurance</p>
      <div class="cards" data-demo="home-cards">
        <a class="card" href="#/work/projects"><span class="quiet">Projects</span><div class="big">${S.projects.length}</div></a>
        <a class="card" href="#/work/models"><span class="quiet">Models</span><div class="big">${S.models.length}</div></a>
        <a class="card" href="#/tasks"><span class="quiet">My tasks open</span><div class="big">${tasks.length}</div></a>
        <a class="card" href="#/demos"><span class="quiet">Clickable demos</span><div class="big">${window.EAX_DEMOS.length}</div></a></div>
      <h2>Start here</h2><div class="cards">
        <a class="card" data-demo="home-master-project" href="#/project/p-master"><h3>🏛 Master Demo Project</h3><p class="quiet">Every tab filled in: phases, stakeholders, key questions, decisions, sign-off.</p></a>
        <a class="card" data-demo="home-master-model" href="#/model/m-master"><h3>🧭 Master Demo Model</h3><p class="quiet">Every layer filled in: ${model("m-master").ents.length} entities, ${model("m-master").rels.length} relationships, views and reports.</p></a></div>
      <h2>My projects</h2><div class="cards">${me.map(projectCard).join("")}</div>
      <h2>Notifications</h2><div class="tablebox"><table><tbody>${S.notifications.map((n) => `<tr class="click" onclick="location.hash='${n.route}'"><td>${esc(n.what)}</td><td class="quiet">${esc(n.when)}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function projectCard(p) {
    const steps = p.phases.flatMap((x) => x.steps); const done = steps.filter((s) => s.status === "Done").length;
    return `<a class="card" href="#/project/${p.id}"><h3>${p.icon} ${esc(p.name)}</h3><p class="quiet small">${esc(p.description)}</p>
      <div>${statusPill(p.status)}<span class="pill">${esc(p.template)}</span></div>
      <p class="small quiet">${done} of ${steps.length} steps done · lead ${esc(p.lead)}</p></a>`;
  }
  function modelCard(m) {
    return `<a class="card" href="#/${m.kind === "library" ? "library" : "model"}/${m.id}"><h3>${m.kind === "library" ? "📚" : "🧭"} ${esc(m.name)}${m.locked ? " 🔒" : ""}</h3>
      <p class="quiet small">${esc(m.description)}</p><div>${pill(m.kind === "library" ? "Library model" : "Project model")}${pill(m.level)}</div>
      <p class="small quiet">${m.ents.length} entities · ${m.rels.length} relationships · built on ${esc(m.builtOn)}</p></a>`;
  }

  // ---------------------------------------------------------------- lists
  function workProjects() { return `<div class="crumbs">Architecture Work</div><h1>My projects</h1><div class="cards" data-demo="project-list">${S.projects.map(projectCard).join("")}</div>`; }
  function workModels() { return `<div class="crumbs">Architecture Work</div><h1>My models</h1><div class="cards" data-demo="model-list">${S.models.filter((m) => m.kind !== "library").map(modelCard).join("")}</div>`; }
  function tasksPage() {
    const rows = S.projects.flatMap((p) => p.tasks.map((t) => ({ ...t, p })));
    return `<h1>My tasks</h1><div class="tablebox"><table><thead><tr><th>Task</th><th>Project</th><th>Who</th><th>Due</th><th>Status</th></tr></thead><tbody>${
      rows.map((t) => `<tr class="click" onclick="location.hash='#/project/${t.p.id}/tasks'"><td>${esc(t.title)}</td><td>${esc(t.p.name)}</td><td>${esc(t.who)}</td><td>${esc(t.due)}</td><td>${statusPill(t.status)}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function notificationsPage() {
    return `<h1>Notifications</h1><div class="tablebox"><table><tbody>${S.notifications.map((n) => `<tr class="click" onclick="location.hash='${n.route}'"><td>${esc(n.what)}</td><td class="quiet">${esc(n.when)}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function modelAdmin(q) {
    if (q.get("new")) setTimeout(newModelDialog, 0);
    return `<div class="crumbs">Model Admin</div><div class="head"><div class="grow"><h1>Models</h1></div><button class="primary" data-demo="new-model" onclick="EAX.newModel()">+ Add or make a model</button></div>
      <div class="tablebox"><table><thead><tr><th>Model</th><th>Kind</th><th>Level</th><th>Project</th><th>Entities</th><th>Relationships</th><th>Owner</th></tr></thead><tbody>${
      S.models.map((m) => `<tr class="click" onclick="location.hash='#/${m.kind === "library" ? "library" : "model"}/${m.id}'"><td>${esc(m.name)}${m.locked ? " 🔒" : ""}</td><td>${m.kind === "library" ? "Library" : "Project"}</td><td>${esc(m.level)}</td>
        <td>${esc(m.project ? project(m.project)?.name : "")}</td><td class="num">${m.ents.length}</td><td class="num">${m.rels.length}</td><td>${esc(m.owner)}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function projectAdmin(q) {
    if (q.get("new")) setTimeout(newProjectDialog, 0);
    return `<div class="crumbs">Project Admin</div><div class="head"><div class="grow"><h1>Projects</h1></div><button class="primary" data-demo="new-project" onclick="EAX.newProject()">+ New project</button></div>
      <div class="tablebox"><table><thead><tr><th>Project</th><th>Template</th><th>Status</th><th>Lead</th><th>From</th><th>To</th><th>Budget</th></tr></thead><tbody>${
      S.projects.map((p) => `<tr class="click" onclick="location.hash='#/project/${p.id}'"><td>${p.icon} ${esc(p.name)}</td><td>${esc(p.template)}</td><td>${statusPill(p.status)}</td><td>${esc(p.lead)}</td><td>${p.start}</td><td>${p.end}</td><td class="num">${money(p.budget)}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function newProjectDialog() {
    modal("New project", `<label class="field"><span>Name</span><input id="np-name" data-demo="np-name" value="Broker Portal Renewal"></label>
      <label class="field"><span>Template</span><select id="np-tpl"><option>TOGAF ADM (full)</option><option>TOGAF ADM (segment)</option><option>Agile architecture</option><option>Blank project</option></select></label>
      <label class="field"><span>Start from a model</span><select id="np-model"><option value="">A new empty model</option>${S.models.filter((m) => m.kind !== "library").map((m) => `<option value="${m.id}">Copy of ${esc(m.name)}</option>`).join("")}</select></label>
      <label class="field"><span>Lead</span><select><option>Gaurav Verma</option><option>Thandi Mokoena</option><option>Sipho Ndlovu</option></select></label>`,
    [["Create the project", (b) => {
      const name = b.querySelector("#np-name").value.trim(); if (!name) return false;
      const src = model(b.querySelector("#np-model").value);
      const pid = rand("p"); const mid = rand("m");
      const copy = src ? JSON.parse(JSON.stringify(src)) : { ents: [], rels: [], views: [] };
      S.models.push({ ...copy, id: mid, name: `${name}: Architecture`, kind: "project", level: "Segment", locked: false, project: pid,
        description: src ? `Copied from ${src.name}.` : "A new model.", builtOn: "ArchiMate 4", owner: "Gaurav Verma", uncommitted: [] });
      const base = project("p-cloud");
      S.projects.push({ ...JSON.parse(JSON.stringify(base)), id: pid, name, template: b.querySelector("#np-tpl").value, status: "Starting", lead: "Gaurav Verma",
        start: today(), icon: "🆕", description: "Made in this demo.", models: [mid], stakeholders: [], questions: [], tasks: [], signoff: [], documents: [] });
      location.hash = `#/project/${pid}`; toast(`${name} created, with its model`);
    }, true]]);
  }
  function newModelDialog(fromId) {
    const src = fromId ? model(fromId) : null;
    modal(src ? `Create a model from ${src.name}` : "Add or make a model", `
      <label class="field"><span>What to create</span><select><option>Project model</option><option disabled>Root metamodel · needs the Model Creator role</option></select></label>
      <label class="field"><span>Name</span><input id="nm-name" data-demo="nm-name" value="${src ? "Protea People" : "New model"}"></label>
      <label class="field"><span>Start from</span><select id="nm-src">${S.models.map((m) => `<option value="${m.id}" ${m.id === (fromId || "m-master") ? "selected" : ""}>${esc(m.name)}</option>`).join("")}</select></label>
      <div class="field"><span>Copy</span>
        <label class="radio"><input type="radio" name="copy" value="metamodel"><span><b>Without data</b><br><span class="quiet small">The metamodel only: types, attributes, rules</span></span></label>
        <label class="radio" data-demo="nm-with-data"><input type="radio" name="copy" value="content" checked><span><b>With the data</b><br><span class="quiet small">Every entity, value and relationship as they are now</span></span></label></div>
      <label class="field"><span>Project</span><select id="nm-proj"><option value="">None yet</option>${S.projects.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select></label>`,
    [["Create", (b) => {
      const s = model(b.querySelector("#nm-src").value); const withData = b.querySelector("input[name=copy]:checked").value === "content";
      const name = b.querySelector("#nm-name").value.trim() || "New model"; const id = rand("m");
      const copy = JSON.parse(JSON.stringify(s));
      S.models.push({ ...copy, id, name, kind: "project", level: "Segment", locked: false, project: b.querySelector("#nm-proj").value || null, owner: "Gaurav Verma",
        description: `Copied from ${s.name}${withData ? ", with the data" : ", without data"}.`, ents: withData ? copy.ents : [], rels: withData ? copy.rels : [], uncommitted: [], copiedFrom: s.id });
      const pj = project(b.querySelector("#nm-proj").value); if (pj) pj.models.push(id);
      location.hash = `#/model/${id}`; toast(`${name} created`);
    }, true]]);
  }

  // ---------------------------------------------------------------- the project page
  const PTABS = [["home", "Home"], ["phases", "Phases"], ["charter", "Charter"], ["models", "Models"], ["stakeholders", "Stakeholders"],
    ["questions", "Key questions"], ["principles", "Principles"], ["governance", "Governance log"], ["tasks", "Tasks"], ["plan", "Project plan"],
    ["signoff", "Sign-off"], ["documents", "Documents"]];
  function projectPage(id, tab) {
    const p = project(id); if (!p) return notFound();
    tab = tab || "home";
    const steps = p.phases.flatMap((x) => x.steps); const done = steps.filter((s) => s.status === "Done").length;
    const head = `<div class="crumbs"><a href="#/work/projects">My projects</a> › ${esc(p.name)}</div>
      <div class="head"><div class="grow"><h1>${p.icon} ${esc(p.name)} ${statusPill(p.status)}</h1><p class="quiet">${esc(p.description)}</p></div></div>
      <nav class="tabs" data-demo="project-tabs">${PTABS.map(([k, l]) => `<a class="${k === tab ? "on" : ""}" data-demo="ptab-${k}" href="#/project/${p.id}/${k}">${l}</a>`).join("")}</nav>`;
    const body = {
      home: () => `<div class="facts"><div class="fact"><b>${done} / ${steps.length}</b><span>steps done</span></div><div class="fact"><b>${money(p.budget)}</b><span>budget</span></div>
          <div class="fact"><b>${p.start} → ${p.end}</b><span>dates</span></div><div class="fact"><b>${esc(p.lead)}</b><span>lead</span></div><div class="fact"><b>${esc(p.sponsor)}</b><span>sponsor</span></div></div>
        <div class="grid2"><div><h3>Where it stands</h3>${p.phases.map((x) => phaseBar(x)).join("")}</div>
          <div><h3>Its models</h3><div class="cards">${p.models.map((m) => model(m)).filter(Boolean).map(modelCard).join("")}</div>
          <h3>Open tasks</h3><ul>${p.tasks.filter((t) => t.status !== "Done").map((t) => `<li>${esc(t.title)} <span class="quiet small">${esc(t.who)}, ${t.due}</span></li>`).join("") || "<li class=quiet>None</li>"}</ul></div></div>`,
      phases: () => `<p class="quiet">The TOGAF ADM phases and their steps. Tick a step to mark it done.</p><div data-demo="phases">${p.phases.map((x, i) => `<details class="phase" ${x.steps.some((s) => s.status === "In progress") ? "open" : ""}>
          <summary>${x.code === "P" ? "Preliminary" : x.code === "R" ? "Requirements Management" : `Phase ${x.code}: ${esc(x.name)}`}${phaseProgress(x)}</summary>
          <table><tbody>${x.steps.map((s, j) => `<tr><td><label><input type="checkbox" ${s.status === "Done" ? "checked" : ""} onchange="EAX.step('${p.id}',${i},${j},this.checked)"> ${esc(s.name)}</label></td><td>${statusPill(s.status)}</td></tr>`).join("")}</tbody></table></details>`).join("")}</div>`,
      charter: () => `<div class="grid2">${[["Purpose", p.charter.purpose], ["Scope", p.charter.scope], ["Constraints", p.charter.constraints], ["Success criteria", p.charter.criteria]].map(([k, v]) => `<div class="card"><h3>${k}</h3><p>${esc(v)}</p></div>`).join("")}</div>`,
      models: () => `<div class="cards">${p.models.map((m) => model(m)).filter(Boolean).map(modelCard).join("")}</div><p><button onclick="EAX.newModel()">+ Add a model to this project</button></p>`,
      stakeholders: () => stakeholders(p),
      questions: () => `<div class="tablebox"><table><thead><tr><th>Question</th><th>Answer</th><th>Who</th><th>Status</th></tr></thead><tbody>${p.questions.map((q) => `<tr><td>${esc(q.q)}</td><td>${esc(q.a) || "<span class=quiet>Not answered yet</span>"}</td><td>${esc(q.by)}</td><td>${statusPill(q.status)}</td></tr>`).join("")}</tbody></table></div>`,
      principles: () => { const m = model(p.models[0]); const pr = m ? m.ents.filter((e) => e.type === "Principle") : [];
        return pr.length ? `<div class="cards">${pr.map((e) => `<a class="card" href="#/model/${m.id}/entity/${e.id}"><h3>${esc(e.name)}</h3><p class="small">${esc(e.description)}</p><p class="small quiet"><b>Rationale:</b> ${esc(e.values.Rationale)}<br><b>Implications:</b> ${esc(e.values.Implications)}</p></a>`).join("")}</div>` : `<p class="quiet">No principles in this project's model yet.</p>`; },
      governance: () => `<div class="tablebox"><table><thead><tr><th>Id</th><th>Date</th><th>Decision</th><th>Outcome</th><th>By</th></tr></thead><tbody>${p.decisions.map((d) => `<tr><td>${d.id}</td><td>${d.date}</td><td>${esc(d.title)}</td><td>${statusPill(d.outcome)}</td><td>${esc(d.by)}</td></tr>`).join("") || `<tr><td colspan=5 class=quiet>No decisions logged yet.</td></tr>`}</tbody></table></div>`,
      tasks: () => `<div class="tablebox"><table><thead><tr><th>Task</th><th>Who</th><th>Due</th><th>Status</th></tr></thead><tbody>${p.tasks.map((t) => `<tr><td>${esc(t.title)}</td><td>${esc(t.who)}</td><td>${t.due}</td><td>${statusPill(t.status)}</td></tr>`).join("")}</tbody></table></div>`,
      plan: () => { const m = model(p.models[0]); return m ? roadmap(m) : ""; },
      signoff: () => `<div class="tablebox"><table><thead><tr><th>Deliverable</th><th>Who signs</th><th>Status</th><th>Date</th><th></th></tr></thead><tbody>${p.signoff.map((s, i) => `<tr><td>${esc(s.what)}</td><td>${esc(s.who)}</td><td>${statusPill(s.status)}</td><td>${s.date}</td><td>${s.status === "Waiting" ? `<button class="small" data-demo="sign" onclick="EAX.sign('${p.id}',${i})">Sign</button>` : ""}</td></tr>`).join("") || `<tr><td colspan=5 class=quiet>Nothing to sign yet.</td></tr>`}</tbody></table></div>`,
      documents: () => `<div class="tablebox"><table><tbody>${p.documents.map((d) => `<tr><td>📄 ${esc(d)}</td><td><button class="small" onclick="EAX.toast('In EA Explorer this downloads ${esc(d)}')">Download</button></td></tr>`).join("") || `<tr><td class=quiet>No documents yet.</td></tr>`}</tbody></table></div>`,
    }[tab];
    return head + (body ? body() : notFound());
  }
  function phaseProgress(x) { const d = x.steps.filter((s) => s.status === "Done").length; return `<span class="bar-wrap"><i style="width:${Math.round(100 * d / x.steps.length)}%"></i></span><span class="quiet small">${d}/${x.steps.length}</span>`; }
  function phaseBar(x) { return `<div style="display:flex;gap:8px;align-items:center;margin:3px 0"><span style="width:28px">${x.code}</span>${phaseProgress(x)}<span class="small">${esc(x.name)}</span></div>`; }
  function stakeholders(p) {
    const pos = { High: 80, Medium: 50, Low: 20 };
    return `<div class="grid2"><div class="tablebox"><table><thead><tr><th>Stakeholder</th><th>Role</th><th>Power</th><th>Interest</th><th>Concern</th></tr></thead><tbody>${
      p.stakeholders.map((s) => `<tr><td>${esc(s.name)}</td><td>${esc(s.role)}</td><td>${s.power}</td><td>${s.interest}</td><td>${esc(s.concern)}</td></tr>`).join("")}</tbody></table></div>
      <div class="pi" data-demo="power-interest"><div class="q" style="left:0;top:0">Keep satisfied</div><div class="q" style="left:50%;top:0;background:#fbe7e6">Manage closely</div>
        <div class="q" style="left:0;top:50%">Monitor</div><div class="q" style="left:50%;top:50%">Keep informed</div>
        ${spread(p.stakeholders, (s) => s.power + s.interest).map(([s, k]) => `<span class="dot" title="${esc(s.concern)}" style="left:${pos[s.interest] + (k % 2) * 20 - 10}%;top:${100 - pos[s.power] + Math.floor(k / 2) * 9 - 6}%">${esc(s.name)}</span>`).join("")}
        <span class="quiet small" style="position:absolute;bottom:4px;right:8px">interest →</span><span class="quiet small" style="position:absolute;top:4px;right:8px;writing-mode:vertical-rl">power ↑</span></div></div>`;
  }

  // ---------------------------------------------------------------- the model page
  const MTABS = [["overview", "Overview"], ["grid", "Edit in the grid"], ["changes", "Uncommitted changes"], ["views", "Standard views"], ["graph", "Graph of the model"], ["reports", "Reports"], ["quality", "Quality"]];
  function modelPage(id, section, arg, arg2) {
    const m = model(id); if (!m) return notFound();
    section = section || "overview";
    const proj = m.project && project(m.project);
    const head = `<div class="crumbs"><a href="#/work/models">My models</a>${proj ? ` › <a href="#/project/${proj.id}">${esc(proj.name)}</a>` : ""} › ${esc(m.name)}</div>
      <div class="head"><div class="grow"><h1>🧭 ${esc(m.name)}${m.locked ? ` <span class="pill warn">🔒 read-only</span>` : ""}</h1><p class="quiet">${esc(m.description)}</p></div></div>
      <nav class="tabs" data-demo="model-tabs">${MTABS.map(([k, l]) => `<a class="${(k === section || (k === "grid" && section === "entity")) ? "on" : ""}" data-demo="mtab-${k}" href="#/model/${m.id}/${k}">${l}${k === "changes" && m.uncommitted.length ? ` (${m.uncommitted.length})` : ""}</a>`).join("")}</nav>`;
    const body = {
      overview: () => overview(m), grid: () => grid(m, arg || "Capability"), entity: () => entityPage(m, arg, arg2 || "details"),
      changes: () => changes(m), views: () => views(m, arg || "layered"), graph: () => graphPage(m, arg), reports: () => reports(m, arg || "heatmap"), quality: () => quality(m),
    }[section];
    return head + (body ? body() : notFound());
  }
  function overview(m) {
    const by = {}; m.ents.forEach((e) => { by[e.type] = (by[e.type] || 0) + 1; });
    return `<div class="facts"><div class="fact"><b>${m.ents.length}</b><span>Entities</span></div><div class="fact"><b>${m.rels.length}</b><span>Relationships</span></div>
      <div class="fact"><b>${Object.keys(by).length}</b><span>Entity types in use</span></div><div class="fact"><b>${esc(m.builtOn)}</b><span>Built on</span></div><div class="fact"><b>${esc(m.owner)}</b><span>Model Admin</span></div></div>
      <h3>Entities by layer</h3><div class="cards" data-demo="layers">${LAYERS.map((L) => { const ts = D.TYPES.filter((t) => t[2] === L && by[t[0]]); if (!ts.length) return "";
        return `<div class="card"><span class="layerchip L-${L}">${L}</span>${ts.map(([c, n]) => `<div style="display:flex;justify-content:space-between;margin-top:4px"><a href="#/model/${m.id}/grid/${c}">${n}</a><span class="quiet">${by[c]}</span></div>`).join("")}</div>`; }).join("")}</div>`;
  }
  function sideTypes(m, current, base) {
    const by = {}; m.ents.forEach((e) => { by[e.type] = (by[e.type] || 0) + 1; });
    return `<aside class="side" data-demo="type-list">${LAYERS.map((L) => { const ts = D.TYPES.filter((t) => t[2] === L); return `<div class="layer">${L}</div>${ts.map(([c, n]) =>
      `<a class="${c === current ? "on" : ""}" href="${base}${c}">${n}<span class="n">${by[c] || 0}</span></a>`).join("")}`; }).join("")}</aside>`;
  }
  function grid(m, type) {
    const t = TYPE[type] || TYPE.Capability; const rows = m.ents.filter((e) => e.type === t.code);
    const why = m.locked ? `${m.name} is read-only: copy it to change it.` : "";
    const cols = ["Name", "Description", ...t.attrs];
    const cell = (e, c) => c === "Name" ? e.name : c === "Description" ? e.description : e.values[c];
    return `<div class="layout">${sideTypes(m, t.code, `#/model/${m.id}/grid/`)}<div>
      <div class="toolbar"><h2 style="margin:0" class="grow">${esc(t.name)} <span class="layerchip L-${t.layer}">${t.layer}</span></h2>
        <input placeholder="Filter ${rows.length} rows" oninput="EAX.filter(this.value)" data-demo="grid-filter">
        <button data-demo="grid-add" ${why ? `disabled title="${esc(why)}"` : ""} onclick="EAX.addRow()">+ Row</button>
        <button class="primary" data-demo="grid-save" ${why ? `disabled title="${esc(why)}"` : ""} onclick="EAX.saveGrid('${m.id}','${t.code}')">Save</button></div>
      ${why ? `<p class="quiet">${esc(why)}</p>` : `<p class="quiet small">Click a cell to change it; paste from Excel works too. Save puts the rows in Uncommitted changes; commit them there.</p>`}
      <div class="tablebox"><table id="grid" data-demo="grid"><thead><tr><th></th>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${
        rows.map((e) => `<tr data-id="${e.id}"><td><a href="#/model/${m.id}/entity/${e.id}" title="Open">↗</a></td>${cols.map((c) => `<td data-col="${esc(c)}" ${why ? "" : 'contenteditable="true"'} class="${typeof cell(e, c) === "number" ? "num" : ""}">${esc(cell(e, c))}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div></div>`;
  }
  function changes(m) {
    return `<div class="toolbar"><span class="grow quiet">Saved but not yet committed: only you see these until you commit.</span>
      <input id="commit-msg" data-demo="commit-msg" placeholder="What changed" style="width:280px" value="${m.uncommitted.length ? "Demo: grid changes" : ""}">
      <button class="primary" data-demo="commit" ${m.uncommitted.length ? "" : "disabled"} onclick="EAX.commit('${m.id}')">Commit</button>
      <button ${m.uncommitted.length ? "" : "disabled"} onclick="EAX.discard('${m.id}')">Discard</button></div>
      <div class="tablebox"><table data-demo="changes"><thead><tr><th>Change</th><th>Type</th><th>Entity</th><th>What</th></tr></thead><tbody>${
      m.uncommitted.map((c) => `<tr class="new"><td>${c.op}</td><td>${esc(TYPE[c.type].name)}</td><td>${esc(c.name)}</td><td class="small">${esc(c.what)}</td></tr>`).join("") || `<tr><td colspan=4 class=quiet>No uncommitted changes. Change something in the grid and press Save.</td></tr>`}</tbody></table></div>
      <h3>Committed</h3><div class="tablebox"><table><tbody>${(m.commits || []).map((c) => `<tr><td>${c.at}</td><td>${esc(c.message)}</td><td>${c.count} changes</td></tr>`).join("") || `<tr><td class=quiet>Nothing committed in this demo yet.</td></tr>`}</tbody></table></div>`;
  }
  const ETABS = [["details", "Details"], ["relations", "Relations"], ["rules", "Rules"], ["history", "History"], ["graph", "Graph"]];
  function entityPage(m, eid, tab) {
    const e = entity(m, eid); if (!e) return notFound();
    const t = TYPE[e.type]; const rs = relsOf(m, e);
    const fails = rules(m, e);
    const body = {
      details: () => `<div class="grid2"><div class="card"><h3>Details</h3><table><tbody><tr><th>Name</th><td>${esc(e.name)}</td></tr><tr><th>Type</th><td>${esc(t.name)}</td></tr>
          <tr><th>Description</th><td>${esc(e.description)}</td></tr>${e.parent ? `<tr><th>Parent</th><td>${esc(e.parent)}</td></tr>` : ""}${t.attrs.map((a) => `<tr><th>${esc(a)}</th><td>${esc(typeof e.values[a] === "number" && a.includes("(R)") ? money(e.values[a]) : e.values[a])}</td></tr>`).join("")}
          <tr><th>Changed</th><td>${esc(e.changedAt)} by ${esc(e.changedBy)}</td></tr></tbody></table></div>
        <div class="card"><h3>Linked to</h3>${rs.slice(0, 12).map((x) => `<div class="small">${x.out ? "→" : "←"} <i>${x.r.type}</i> ${link(m, x.other)} <span class="quiet">${TYPE[x.other.type].name}</span></div>`).join("") || "<p class=quiet>Nothing yet.</p>"}</div></div>`,
      relations: () => `<div class="tablebox"><table data-demo="relations"><thead><tr><th>Direction</th><th>Relationship</th><th>Entity</th><th>Type</th></tr></thead><tbody>${rs.map((x) => `<tr><td>${x.out ? "Out →" : "← In"}</td><td>${x.r.type}</td><td>${link(m, x.other)}</td><td><span class="layerchip L-${TYPE[x.other.type].layer}">${TYPE[x.other.type].name}</span></td></tr>`).join("")}</tbody></table></div>`,
      rules: () => fails.length ? fails.map((f) => `<div class="status bad">✗ ${esc(f)}</div>`).join("") : `<div class="status ok">✓ Every rule passes for this ${esc(t.name)}.</div>`,
      history: () => `<div class="tablebox"><table><tbody>${e.history.map((h) => `<tr><td>${h.at}</td><td>${esc(h.by)}</td><td>${esc(h.what)}</td></tr>`).join("")}</tbody></table></div>`,
      graph: () => neighbourhood(m, e),
    }[tab];
    return `<div class="crumbs"><a href="#/model/${m.id}/grid/${e.type}">${esc(t.name)}</a> › ${esc(e.name)}</div>
      <h2><span class="layerchip L-${t.layer}">${esc(t.name)}</span> ${esc(e.name)}</h2>
      <nav class="tabs" data-demo="entity-tabs">${ETABS.map(([k, l]) => `<a class="${k === tab ? "on" : ""}" data-demo="etab-${k}" href="#/model/${m.id}/entity/${e.id}/${k}">${k === "relations" ? `Relations (${rs.length})` : k === "rules" ? (fails.length ? `Rules (${fails.length} failing)` : "Rules ✓") : l}</a>`).join("")}</nav>${body()}`;
  }
  function rules(m, e) {
    const out = [];
    if (!e.description) out.push("It has no description.");
    if (e.type === "ApplicationComponent" && !relsOf(m, e).some((x) => x.r.type === "Serving" && x.out)) out.push("An application component should serve at least one process, service or actor.");
    if (e.type === "DataObject" && !e.values.Classification) out.push("A data object needs a classification (POPIA).");
    if (e.type === "SystemSoftware" && e.values["Support ends"] && e.values["Support ends"] < "2027-01-01") out.push(`Support ended on ${e.values["Support ends"]}.`);
    return out;
  }
  function quality(m) {
    const all = m.ents.map((e) => ({ e, f: rules(m, e) })).filter((x) => x.f.length);
    const pct = Math.round(100 * (m.ents.length - all.length) / Math.max(1, m.ents.length));
    return `<div class="facts"><div class="fact"><b>${pct}%</b><span>entities pass every rule</span></div><div class="fact"><b>${all.length}</b><span>with a failing check</span></div></div>
      <div class="tablebox"><table data-demo="quality"><thead><tr><th>Entity</th><th>Type</th><th>Failing check</th></tr></thead><tbody>${all.map((x) => x.f.map((f) => `<tr><td>${link(m, x.e)}</td><td>${TYPE[x.e.type].name}</td><td>${esc(f)}</td></tr>`).join("")).join("")}</tbody></table></div>`;
  }

  // ---------------------------------------------------------------- diagrams (SVG)
  const FILL = { Motivation: "#d9d2f3", Strategy: "#f5dfbf", Business: "#fff3b0", Application: "#c7ecfb", Technology: "#cdeccd", Implementation: "#f8d4d4" };
  function svgDiagram(m, rowsSpec, opts) {
    // rowsSpec: [[label, [entities]]]; draws boxes in rows and the relationships between boxes on screen
    const W = Math.max(980, ...rowsSpec.map(([, es]) => 40 + es.length * 170)); const RH = 120; const H = rowsSpec.length * RH + 20;
    const pos = {}; let svg = "";
    rowsSpec.forEach(([label, es], i) => {
      const y = 10 + i * RH; const layer = es[0] ? TYPE[es[0].type].layer : "Business";
      svg += `<rect x="4" y="${y}" width="${W - 8}" height="${RH - 10}" rx="8" fill="${FILL[layer]}" opacity=".35"/><text x="14" y="${y + 18}" font-size="12" fill="#5b6775">${esc(label)}</text>`;
      const gap = (W - 40) / Math.max(es.length, 1);
      es.forEach((e, j) => { const x = 20 + j * gap + (gap - 150) / 2; pos[e.id] = { x, y: y + 34, w: 150, h: 46 }; });
    });
    const shown = new Set(Object.keys(pos));
    m.rels.filter((r) => shown.has(r.source) && shown.has(r.target) && (!opts || !opts.only || opts.only.includes(r.type))).forEach((r) => {
      const a = pos[r.source], b = pos[r.target];
      const x1 = a.x + a.w / 2, y1 = a.y + (b.y > a.y ? a.h : b.y < a.y ? 0 : a.h / 2), x2 = b.x + b.w / 2, y2 = b.y + (a.y > b.y ? b.h : a.y < b.y ? 0 : b.h / 2);
      const dash = r.type === "Serving" ? "" : r.type === "Realization" ? "5 3" : r.type === "Triggering" ? "" : "2 3";
      svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#7a8796" stroke-width="1.3" stroke-dasharray="${dash}" marker-end="url(#arrow)"><title>${r.type}</title></line>`;
    });
    rowsSpec.forEach(([, es]) => es.forEach((e) => { const p = pos[e.id];
      svg += `<g class="node" data-demo="node" onclick="location.hash='#/model/${m.id}/entity/${e.id}'"><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="6" fill="${FILL[TYPE[e.type].layer]}" stroke="#6b7785"/>
        <text x="${p.x + 8}" y="${p.y + 18}" font-size="12" font-weight="600" fill="#1d2733">${esc(e.name.length > 22 ? e.name.slice(0, 21) + "…" : e.name)}</text>
        <text x="${p.x + 8}" y="${p.y + 35}" font-size="10" fill="#5b6775">«${esc(TYPE[e.type].name)}»</text><title>${esc(e.name)}</title></g>`; }));
    return `<div class="diagram" data-demo="diagram"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#7a8796"/></marker></defs>${svg}</svg></div>`;
  }
  const VIEWS = [["layered", "Layered view: claims"], ["capabilities", "Capability map"], ["claims-flow", "Claims process"], ["motivation", "Motivation: drivers to requirements"]];
  function views(m, which) {
    const of = (t, names) => m.ents.filter((e) => e.type === t && (!names || names.includes(e.name)));
    let pic = "";
    if (which === "layered") pic = svgDiagram(m, [["Business: processes", of("BusinessProcess").slice(0, 5)], ["Application: components", of("ApplicationComponent").filter((e) => relsOf(m, e).some((x) => x.other.type === "BusinessProcess")).slice(0, 7)],
      ["Application: services", of("ApplicationService")], ["Technology", of("SystemSoftware").concat(of("TechnologyService")).slice(0, 6)]].filter((r) => r[1].length));
    else if (which === "capabilities") pic = heatmap(m);
    else if (which === "claims-flow") pic = svgDiagram(m, [["Who", of("BusinessActor", ["Contact Centre", "Claims Team", "Policyholder"])], ["Process", of("BusinessProcess", ["Lodge Claim", "Assess Claim", "Settle Claim"])],
      ["Applications", of("ApplicationComponent", ["WhatsApp Channel", "Mobile App", "Salesforce CRM", "Guidewire ClaimCenter", "Fraud Analytics (FRISS)", "SAP S/4HANA Finance"])]].filter((r) => r[1].length));
    else if (which === "motivation") pic = svgDiagram(m, [["Drivers", of("Driver")], ["Goals", of("Goal")], ["Requirements", of("Requirement")]].filter((r) => r[1].length));
    return `<div class="toolbar"><select data-demo="view-pick" onchange="location.hash='#/model/${m.id}/views/'+this.value">${VIEWS.map(([k, l]) => `<option value="${k}" ${k === which ? "selected" : ""}>${l}</option>`).join("")}</select>
      <span class="quiet small grow">Click a box to open the entity. Solid lines: serving and triggering; dashed: realization.</span>
      <button onclick="EAX.toast('In EA Explorer this opens the view in draw.io')">Open in draw.io</button></div>${pic || "<p class=quiet>Nothing to draw in this model.</p>"}`;
  }
  function neighbourhood(m, e) {
    const rs = relsOf(m, e).slice(0, 16); const W = 900, H = 520, cx = W / 2, cy = H / 2, R = 200;
    let s = "";
    rs.forEach((x, i) => { const a = (2 * Math.PI * i) / rs.length - Math.PI / 2; const nx = cx + R * Math.cos(a), ny = cy + R * 0.8 * Math.sin(a);
      s += `<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="#9aa6b4"/><text x="${(cx + nx) / 2}" y="${(cy + ny) / 2 - 3}" font-size="10" fill="#5b6775" text-anchor="middle">${x.r.type}</text>
        <g class="node" onclick="location.hash='#/model/${m.id}/entity/${x.other.id}/graph'"><rect x="${nx - 75}" y="${ny - 20}" width="150" height="40" rx="6" fill="${FILL[TYPE[x.other.type].layer]}" stroke="#6b7785"/>
        <text x="${nx}" y="${ny - 3}" font-size="11" font-weight="600" text-anchor="middle">${esc(x.other.name.length > 22 ? x.other.name.slice(0, 21) + "…" : x.other.name)}</text>
        <text x="${nx}" y="${ny + 12}" font-size="9" fill="#5b6775" text-anchor="middle">«${esc(TYPE[x.other.type].name)}»</text></g>`; });
    s += `<rect x="${cx - 90}" y="${cy - 25}" width="180" height="50" rx="8" fill="${FILL[TYPE[e.type].layer]}" stroke="#1f5fb8" stroke-width="2.5"/>
      <text x="${cx}" y="${cy}" font-size="13" font-weight="700" text-anchor="middle">${esc(e.name)}</text><text x="${cx}" y="${cy + 15}" font-size="10" fill="#5b6775" text-anchor="middle">«${esc(TYPE[e.type].name)}»</text>`;
    return `<p class="quiet small">Click a neighbour to walk the graph.</p><div class="diagram" data-demo="graph"><svg width="${W}" height="${H}">${s}</svg></div>`;
  }
  function graphPage(m, eid) {
    const start = eid ? entity(m, eid) : (m.ents.find((e) => e.name === "Guidewire ClaimCenter") || m.ents[0]);
    if (!start) return "<p class=quiet>This model is empty.</p>";
    return `<div class="toolbar"><span>Start from</span><select data-demo="graph-pick" onchange="location.hash='#/model/${m.id}/graph/'+this.value">${m.ents.slice().sort((a, b) => a.name.localeCompare(b.name)).map((e) => `<option value="${e.id}" ${e.id === start.id ? "selected" : ""}>${esc(e.name)} (${TYPE[e.type].name})</option>`).join("")}</select></div>${neighbourhood(m, start)}`;
  }

  // ---------------------------------------------------------------- reports
  const REPORTS = [["heatmap", "Capability heat map"], ["portfolio", "Application portfolio (TIME)"], ["roadmap", "Roadmap"], ["cost", "Application cost"], ["risks", "Risk register"]];
  function reports(m, which) {
    const body = { heatmap: () => heatmap(m), portfolio: () => portfolio(m), roadmap: () => roadmap(m), cost: () => cost(m), risks: () => risks(m) }[which];
    return `<nav class="tabs" data-demo="report-tabs">${REPORTS.map(([k, l]) => `<a class="${k === which ? "on" : ""}" data-demo="report-${k}" href="#/model/${m.id}/reports/${k}">${l}</a>`).join("")}</nav>${body ? body() : ""}`;
  }
  function heatmap(m) {
    const caps = m.ents.filter((e) => e.type === "Capability"); const l1 = caps.filter((c) => !c.parent);
    if (!caps.length) return "<p class=quiet>No capabilities in this model.</p>";
    return `<div class="legend">Maturity: ${[1, 2, 3, 4, 5].map((n) => `<span><i class="m${n}"></i>${n}</span>`).join("")} <span class="quiet">· ★ high importance</span></div>
      <div class="heat" data-demo="heatmap">${l1.map((c) => { const kids = caps.filter((k) => k.parent === c.name);
        return `<div class="l1"><b class="cell m${c.values.Maturity}" onclick="location.hash='#/model/${m.id}/entity/${c.id}'">${esc(c.name)} ${c.values.Importance === "High" ? "★" : ""}</b>${
          kids.map((k) => `<div class="cell m${k.values.Maturity}" onclick="location.hash='#/model/${m.id}/entity/${k.id}'">${esc(k.name)} ${k.values.Importance === "High" ? "★" : ""}</div>`).join("")}</div>`; }).join("")}</div>`;
  }
  function portfolio(m) {
    const apps = m.ents.filter((e) => e.type === "ApplicationComponent" && e.values["Business fit"]);
    if (!apps.length) return "<p class=quiet>No applications with fit scores in this model.</p>";
    const col = { Invest: "#1e7b3c", Tolerate: "#a15c00", Migrate: "#1f5fb8", Eliminate: "#b3261e" };
    return `<div><div class="pi" data-demo="portfolio" style="height:420px;margin-bottom:14px">
        <div class="q" style="left:0;top:0;background:#eef4fd">Migrate: good fit, weak technology</div><div class="q" style="left:50%;top:0;background:#e9f5ec">Invest</div>
        <div class="q" style="left:0;top:50%;background:#fbecea">Eliminate</div><div class="q" style="left:50%;top:50%;background:#fdf3e3">Tolerate</div>
        ${spread(apps, (a) => a.values["Technical fit"] + "|" + a.values["Business fit"]).map(([a, k]) => `<span class="dot" style="background:${col[a.values.TIME]};left:${a.values["Technical fit"] * 10 - 5 + (k % 2) * 8}%;top:${100 - a.values["Business fit"] * 10 + Math.floor(k / 2) * 8 - (k ? 0 : 0)}%;cursor:pointer" onclick="location.hash='#/model/${m.id}/entity/${a.id}'">${esc(a.name)}</span>`).join("")}
        <span class="quiet small" style="position:absolute;bottom:4px;right:8px">technical fit →</span><span class="quiet small" style="position:absolute;top:30px;right:8px;writing-mode:vertical-rl">business fit ↑</span></div>
      <div class="tablebox"><table><thead><tr><th>Application</th><th>TIME</th><th>Business</th><th>Technical</th><th>Lifecycle</th></tr></thead><tbody>${
        apps.map((a) => `<tr><td>${link(m, a)}</td><td>${statusPill(a.values.TIME)}</td><td class="num">${a.values["Business fit"]}</td><td class="num">${a.values["Technical fit"]}</td><td>${esc(a.values.Lifecycle)}</td></tr>`).join("")}</tbody></table></div></div>`;
  }
  function roadmap(m) {
    const wps = m.ents.filter((e) => e.type === "WorkPackage" && e.values.Start);
    if (!wps.length) return "<p class=quiet>No work packages with dates in this model.</p>";
    const t0 = new Date("2027-01-01").getTime(), t1 = new Date("2028-12-31").getTime(); const pct = (d) => Math.max(0, Math.min(100, 100 * (new Date(d).getTime() - t0) / (t1 - t0)));
    const plateaus = m.ents.filter((e) => e.type === "Plateau" && e.values.From >= "2027");
    return `<div class="gantt" data-demo="roadmap"><div class="scale"><span></span><div class="ticks">${["Jan 2027", "Jul 2027", "Jan 2028", "Jul 2028", "Dec 2028"].map((t) => `<span>${t}</span>`).join("")}</div></div>
      ${plateaus.map((p) => `<div class="row"><span class="small"><b>${esc(p.name)}</b></span><div class="track"><div class="bar" style="background:#d9dee5;color:#1d2733;left:${pct(p.values.From)}%;width:${pct(p.values.To) - pct(p.values.From)}%">plateau</div></div></div>`).join("")}
      ${wps.map((w) => `<div class="row"><a class="small" href="#/model/${m.id}/entity/${w.id}">${esc(w.name)}</a><div class="track"><div class="bar ${w.values.Status === "In progress" ? "" : w.values.Status}" style="left:${pct(w.values.Start)}%;width:${pct(w.values.End) - pct(w.values.Start)}%" title="${w.values.Start} to ${w.values.End}">${money(w.values["Budget (R)"])}</div></div></div>`).join("")}
      <p class="small quiet">Total: ${money(wps.reduce((s, w) => s + (w.values["Budget (R)"] || 0), 0))} across ${wps.length} work packages.</p></div>`;
  }
  function cost(m) {
    const apps = m.ents.filter((e) => e.type === "ApplicationComponent" && e.values["Annual cost (R)"]).sort((a, b) => b.values["Annual cost (R)"] - a.values["Annual cost (R)"]);
    const total = apps.reduce((s, a) => s + a.values["Annual cost (R)"], 0); const max = Math.max(1, ...apps.map((a) => a.values["Annual cost (R)"]));
    return `<div class="tablebox"><table data-demo="cost"><thead><tr><th>Application</th><th>TIME</th><th>Annual cost</th><th style="width:40%"></th></tr></thead><tbody>${
      apps.map((a) => `<tr><td>${link(m, a)}</td><td>${statusPill(a.values.TIME || "")}</td><td class="num">${money(a.values["Annual cost (R)"])}</td><td><div style="height:12px;border-radius:3px;background:#8aa9d6;width:${100 * a.values["Annual cost (R)"] / max}%"></div></td></tr>`).join("")}
      <tr><th>Total</th><th></th><th class="num">${money(total)}</th><th></th></tr></tbody></table></div>`;
  }
  function risks(m) {
    const rs = m.ents.filter((e) => e.type === "Risk"); const score = { Low: 1, Medium: 2, High: 3 };
    return `<div class="tablebox"><table data-demo="risks"><thead><tr><th>Risk</th><th>Likelihood</th><th>Impact</th><th>Score</th><th>Owner</th><th>Mitigation</th></tr></thead><tbody>${
      rs.sort((a, b) => score[b.values.Likelihood] * score[b.values.Impact] - score[a.values.Likelihood] * score[a.values.Impact]).map((r) => `<tr><td>${link(m, r)}</td><td>${statusPill(r.values.Likelihood)}</td><td>${statusPill(r.values.Impact)}</td><td class="num">${score[r.values.Likelihood] * score[r.values.Impact]}</td><td>${esc(r.values.Owner)}</td><td class="small">${esc(r.values.Mitigation)}</td></tr>`).join("") || `<tr><td colspan=6 class=quiet>No risks in this model.</td></tr>`}</tbody></table></div>`;
  }

  // ---------------------------------------------------------------- compare
  function compare(q) {
    const left = model(q.get("left") || "m-claims-base"), right = model(q.get("right") || "m-claims-target"); const run = q.get("run");
    const pick = (id, v) => `<select id="${id}" data-demo="${id}">${S.models.map((m) => `<option value="${m.id}" ${m.id === v.id ? "selected" : ""}>${esc(m.name)}</option>`).join("")}</select>`;
    let result = "";
    if (run) {
      const key = (e) => e.type + "|" + e.name; const L = Object.fromEntries(left.ents.map((e) => [key(e), e])), R = Object.fromEntries(right.ents.map((e) => [key(e), e]));
      const items = [];
      for (const k of new Set([...Object.keys(L), ...Object.keys(R)])) {
        const a = L[k], b = R[k];
        if (!a) items.push({ s: "New", e: b, m: right }); else if (!b) items.push({ s: "Eliminated", e: a, m: left });
        else { const diff = Object.keys({ ...a.values, ...b.values }).filter((f) => String(a.values[f]) !== String(b.values[f]));
          items.push({ s: diff.length ? "Changed" : "Kept", e: b, m: right, diff: diff.map((f) => `${f}: ${a.values[f]} → ${b.values[f]}`).join("; ") }); }
      }
      const order = ["New", "Changed", "Eliminated", "Kept"]; items.sort((x, y) => order.indexOf(x.s) - order.indexOf(y.s) || x.e.name.localeCompare(y.e.name));
      const n = (s) => items.filter((i) => i.s === s).length;
      result = `<div class="facts" data-demo="compare-totals">${order.map((s) => `<div class="fact"><b>${n(s)}</b><span>${s}</span></div>`).join("")}</div>
        <div class="toolbar"><label><input type="checkbox" id="hidekept" checked onchange="document.querySelectorAll('tr.kept').forEach(r=>r.style.display=this.checked?'none':'')"> Hide kept</label></div>
        <div class="tablebox"><table data-demo="compare-result"><thead><tr><th>Status</th><th>Type</th><th>Entity</th><th>What changed</th></tr></thead><tbody>${items.map((i) => `<tr class="${i.s === "Kept" ? "kept" : ""}" style="${i.s === "Kept" ? "display:none" : ""}"><td>${pill(i.s, i.s === "New" ? "ok" : i.s === "Eliminated" ? "bad" : i.s === "Changed" ? "warn" : "")}</td><td>${TYPE[i.e.type].name}</td><td>${link(i.m, i.e)}</td><td class="small">${esc(i.diff || "")}</td></tr>`).join("")}</tbody></table></div>`;
    }
    return `<div class="crumbs">Architecture Work › Compare and analyse</div><h1>Compare</h1>
      <div class="card"><div class="grid2"><label class="field"><span>Baseline (left)</span>${pick("left", left)}</label><label class="field"><span>Target (right)</span>${pick("right", right)}</label></div>
      <button class="primary" data-demo="compare-go" onclick="location.hash='#/compare?left='+left.value+'&right='+right.value+'&run=1'">Compare with the defaults</button>
      <button onclick="EAX.toast('In EA Explorer: choose the types and fields that count')">Next: choose what counts</button></div>${result}`;
  }

  // ---------------------------------------------------------------- the model library
  function library() {
    return `<div class="crumbs">Architecture Work › Libraries</div><h1>Model library</h1>
      <div class="cards" data-demo="library-list">${S.models.filter((m) => m.kind === "library").map(modelCard).join("")}</div>
      <h2>Industry packs from GitHub</h2><div class="tablebox"><table data-demo="packs"><thead><tr><th>Pack</th><th>Version</th><th>Installed</th><th>State</th><th></th></tr></thead><tbody>
        <tr><td>HR starter pack</td><td>1.0.0</td><td>1.0.0</td><td>${pill("Installed", "ok")}</td><td></td></tr>
        <tr><td>Insurance starter pack</td><td>1.2.0</td><td>1.1.0</td><td>${pill("Update", "warn")}</td><td><button class="small" onclick="EAX.toast('In EA Explorer: Update installs 1.2.0 from GitHub')">Update</button></td></tr>
        <tr><td>Finance starter pack</td><td>1.0.0</td><td></td><td>${pill("New")}</td><td><button class="small" onclick="EAX.toast('In EA Explorer: Install brings 9 files and one reference model')">Install</button></td></tr></tbody></table></div>
      <p><button onclick="EAX.toast('In EA Explorer: Check for packs reads every source on GitHub')">Check for packs</button> <button onclick="EAX.toast('In EA Explorer: choose a .zip model package to upload')">⬆ Upload a model package</button></p>`;
  }
  function libraryModel(id, tab) {
    const m = model(id); if (!m) return notFound(); tab = tab || "contents";
    const by = {}; m.ents.forEach((e) => { by[e.type] = (by[e.type] || 0) + 1; });
    const tiles = [["📖", "Read me first"], ["📕", "The book"], ["📊", "Metamodel Excel to study"], ["🧾", "Metamodel template"], ["🧭", "Reference model"]];
    return `<div class="crumbs"><a href="#/library">Model library</a> › ${esc(m.name)}</div>
      <div class="head"><div class="grow"><h1>📚 ${esc(m.name)} <span class="pill warn">🔒 read-only</span></h1><p class="quiet">${esc(m.description)}</p></div>
        <button onclick="location.hash='#/model/${m.id}'">Open (read-only)</button><button class="primary" data-demo="create-from" onclick="EAX.newModel('${m.id}')">Create a model from this</button></div>
      <div class="facts"><div class="fact"><b>${Object.keys(by).length}</b><span>Entity types</span></div><div class="fact"><b>${m.ents.length}</b><span>Entities</span></div><div class="fact"><b>${m.rels.length}</b><span>Relationships</span></div></div>
      <nav class="tabs">${[["contents", "Contents"], ["pack", "Pack"], ["built", "Built on this"]].map(([k, l]) => `<a class="${k === tab ? "on" : ""}" data-demo="ltab-${k}" href="#/library/${m.id}/${k}">${l}</a>`).join("")}</nav>
      ${tab === "contents" ? `<h3>Entities by type</h3><div class="tablebox"><table><tbody>${Object.entries(by).map(([t, n]) => `<tr><td>${TYPE[t].name}</td><td class="num">${n}</td></tr>`).join("")}</tbody></table></div>`
        : tab === "pack" ? `<div class="cards" data-demo="pack-tiles">${tiles.map(([i, t]) => `<div class="card"><b>${i} ${t}</b><p class="small quiet">From the ${esc(m.pack || "pack")}.</p><button class="small" onclick="EAX.toast('In EA Explorer this downloads ${t}')">Download</button></div>`).join("")}</div>`
        : `<div class="tablebox"><table><tbody>${S.models.filter((x) => x.copiedFrom === m.id).map((x) => `<tr class="click" onclick="location.hash='#/model/${x.id}'"><td>${esc(x.name)}</td></tr>`).join("") || `<tr><td class=quiet>No model is built on this yet: press Create a model from this.</td></tr>`}</tbody></table></div>`}`;
  }

  // ---------------------------------------------------------------- search
  function search(q) {
    const t = (q.get("q") || "").toLowerCase();
    const hits = t ? S.models.flatMap((m) => m.ents.filter((e) => e.name.toLowerCase().includes(t) || (e.description || "").toLowerCase().includes(t)).map((e) => ({ m, e }))) : [];
    const ps = t ? S.projects.filter((p) => p.name.toLowerCase().includes(t)) : [];
    return `<h1>Search everything</h1><div class="toolbar"><input id="sq" value="${esc(q.get("q") || "")}" placeholder="e.g. claims" style="width:320px" onkeydown="if(event.key==='Enter')location.hash='#/search?q='+encodeURIComponent(this.value)">
      <button class="primary" onclick="location.hash='#/search?q='+encodeURIComponent(sq.value)">Search</button></div>
      ${t ? `<p class="quiet">${hits.length + ps.length} found for “${esc(t)}”.</p>` : ""}
      <div class="tablebox"><table data-demo="search-results"><tbody>${ps.map((p) => `<tr class="click" onclick="location.hash='#/project/${p.id}'"><td>${p.icon} ${esc(p.name)}</td><td>Project</td><td></td></tr>`).join("")}${
        hits.slice(0, 80).map(({ m, e }) => `<tr class="click" onclick="location.hash='#/model/${m.id}/entity/${e.id}'"><td>${esc(e.name)}</td><td><span class="layerchip L-${TYPE[e.type].layer}">${TYPE[e.type].name}</span></td><td class="quiet">${esc(m.name)}</td></tr>`).join("")}</tbody></table></div>`;
  }

  // ---------------------------------------------------------------- demos list
  function demosPage() {
    const areas = [...new Set(window.EAX_DEMOS.map((d) => d.area))];
    return `<h1>Clickable demos</h1><p class="quiet">Each demo walks one function step by step on the sample data. Press a demo, then Next; you can click around at any step.</p>
      ${areas.map((a) => `<h2>${esc(a)}</h2><div class="cards">${window.EAX_DEMOS.filter((d) => d.area === a).map((d) => `<a class="card" data-demo="demo-${d.id}" href="#" onclick="EAX.tour('${d.id}');return false"><h3>▶ ${esc(d.title)}</h3><p class="quiet small">${esc(d.summary)}</p><span class="small quiet">${d.steps.length} steps</span></a>`).join("")}</div>`).join("")}`;
  }
  function notFound() { return `<h1>Not here</h1><p class="quiet">This page is not in the prototype. <a href="#/">Home</a></p>`; }

  // ---------------------------------------------------------------- the router
  const ROUTES = [
    [/^#?\/?$/, () => home()],
    [/^#\/work\/projects$/, () => workProjects()], [/^#\/work\/models$/, () => workModels()],
    [/^#\/tasks$/, () => tasksPage()], [/^#\/notifications$/, () => notificationsPage()],
    [/^#\/project\/([^/]+)(?:\/([^/]+))?$/, (m) => projectPage(m[1], m[2])],
    [/^#\/model\/([^/]+)(?:\/([^/]+))?(?:\/([^/]+))?(?:\/([^/]+))?$/, (m) => modelPage(m[1], m[2], m[3], m[4])],
    [/^#\/compare$/, (m, q) => compare(q)], [/^#\/library$/, () => library()], [/^#\/library\/([^/]+)(?:\/([^/]+))?$/, (m) => libraryModel(m[1], m[2])],
    [/^#\/model-admin\/list$/, (m, q) => modelAdmin(q)], [/^#\/project-admin\/list$/, (m, q) => projectAdmin(q)],
    [/^#\/search$/, (m, q) => search(q)], [/^#\/demos$/, () => demosPage()],
  ];
  function render() {
    const [path, qs] = (location.hash || "#/").split("?"); const q = new URLSearchParams(qs || "");
    let html = null;
    for (const [re, fn] of ROUTES) { const m = path.match(re); if (m) { html = fn(m, q); break; } }
    document.getElementById("main").innerHTML = html == null ? notFound() : html;
    if (!window.__tour) window.scrollTo(0, 0);
    document.dispatchEvent(new Event("eax:rendered"));
  }

  // ---------------------------------------------------------------- actions the screens call
  window.EAX = {
    routes: ROUTES, state: () => S, toast,
    reset() { S = fresh(); render(); toast("Demo data reset"); },
    newProject: newProjectDialog, newModel: newModelDialog,
    step(pid, i, j, on) { const s = project(pid).phases[i].steps[j]; s.status = on ? "Done" : "Not started"; render(); },
    sign(pid, i) { const s = project(pid).signoff[i]; s.status = "Signed"; s.date = today(); render(); toast(`${s.what} signed`); },
    filter(t) { t = t.toLowerCase(); document.querySelectorAll("#grid tbody tr").forEach((r) => { r.style.display = r.textContent.toLowerCase().includes(t) ? "" : "none"; }); },
    addRow() {
      const tb = document.querySelector("#grid tbody"); const head = [...document.querySelectorAll("#grid thead th")].slice(1).map((th) => th.textContent);
      const tr = document.createElement("tr"); tr.className = "new"; tr.dataset.id = "";
      tr.innerHTML = `<td></td>${head.map((c) => `<td data-col="${esc(c)}" contenteditable="true"></td>`).join("")}`; tb.appendChild(tr); tr.children[1].focus();
    },
    saveGrid(mid, type) {
      const m = model(mid); let n = 0;
      document.querySelectorAll("#grid tbody tr").forEach((tr) => {
        const vals = {}; tr.querySelectorAll("td[data-col]").forEach((td) => { vals[td.dataset.col] = td.textContent.trim(); });
        if (!tr.dataset.id) {
          if (!vals.Name) return;
          const e = { id: rand("e"), type, name: vals.Name, description: vals.Description || "", values: {}, parent: null, changedBy: "gaurav", changedAt: today(), history: [{ at: today(), by: "gaurav", what: "Created in the grid" }] };
          TYPE[type].attrs.forEach((a) => { if (vals[a]) e.values[a] = isNaN(+vals[a]) ? vals[a] : +vals[a]; });
          m.ents.push(e); m.uncommitted.push({ op: "Added", type, name: e.name, what: "a new row" }); n++; return;
        }
        const e = entity(m, tr.dataset.id); const diffs = [];
        if (vals.Name !== e.name) { diffs.push(`Name: ${e.name} → ${vals.Name}`); e.name = vals.Name; }
        if (vals.Description !== (e.description || "")) { diffs.push("Description"); e.description = vals.Description; }
        TYPE[type].attrs.forEach((a) => { if (String(e.values[a] == null ? "" : e.values[a]) !== vals[a]) { diffs.push(`${a}: ${e.values[a] ?? ""} → ${vals[a]}`); e.values[a] = isNaN(+vals[a]) || vals[a] === "" ? vals[a] : +vals[a]; } });
        if (diffs.length) { m.uncommitted.push({ op: "Changed", type, name: e.name, what: diffs.join("; ") }); e.history.push({ at: today(), by: "gaurav", what: diffs.join("; ") }); n++; }
      });
      render(); toast(n ? `${n} row${n > 1 ? "s" : ""} saved: commit them in Uncommitted changes` : "Nothing changed");
    },
    commit(mid) { const m = model(mid); m.commits = m.commits || []; m.commits.unshift({ at: new Date().toLocaleString("en-ZA"), message: document.getElementById("commit-msg").value || "Changes", count: m.uncommitted.length }); m.uncommitted = []; render(); toast("Committed: everyone sees the changes now"); },
    discard(mid) { model(mid).uncommitted = []; render(); toast("Discarded (in this prototype the rows stay; EA Explorer puts them back)"); },
    tour: (id) => window.EAX_TOUR.start(id),
  };
  window.addEventListener("hashchange", render);
  document.addEventListener("DOMContentLoaded", () => { document.getElementById("top").innerHTML = topbar(); render(); });
})();

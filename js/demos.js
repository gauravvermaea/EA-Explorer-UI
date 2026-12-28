/* EA Explorer UI prototype: the clickable demos. One entry per UI function; every new UI function adds one here
   (owner, 28 Dec 2026: "Moving forward I want all new UI functions to have clicable demos").
   A step: go (the page, a hash), el (what to point at: a data-demo name, or a CSS selector), title, text, and
   optionally run (done when the step shows: opening a dialog, filling a cell). tests/prototype.test.mjs checks every go is a
   page the prototype has and every el is named in app.js. */
(function () {
  "use strict";
  const DEMOS = [
    { id: "find-your-way", area: "Getting started", title: "Find your way", summary: "The home page, the menus and where the master demo lives.",
      steps: [
        { go: "#/", el: "home-cards", title: "Home", text: "Your projects, models and tasks at a glance. Every card opens its page." },
        { el: "menu-architecture-work", title: "Architecture Work", text: "Your projects and models, comparing models, and the model library." },
        { el: "menu-master-demo", title: "The master demo", text: "Straight to the Master Demo Project and Master Demo Model: everything in them is filled in." },
        { go: "#/work/models", el: "model-list", title: "My models", text: "Every model you work on, with its kind, level and size. The Master Demo Model is the first." },
        { el: "search", title: "Search everything", text: "Type a name, for example claims, and press Enter: projects and entities across every model." },
        { go: "#/search?q=claims", el: "search-results", title: "What it finds", text: "Projects and entities whose name or description holds the words, in every model. Click one to open it." },
        { el: "demos-button", title: "Demos", text: "Every function has a demo like this one. Pick one from the list any time." },
      ] },
    { id: "master-project", area: "Projects", title: "The Master Demo Project", summary: "A TOGAF ADM project with every tab filled in.",
      steps: [
        { go: "#/work/projects", el: "project-list", title: "My projects", text: "The three sample projects. The Master Demo Project is the one with everything filled in: we open it." },
        { go: "#/project/p-master", el: "project-tabs", title: "The project's tabs", text: "Home, phases, charter, models, stakeholders, key questions, principles, governance log, tasks, plan, sign-off, documents." },
        { go: "#/project/p-master/phases", el: "phases", title: "Phases and steps", text: "The ADM phases with their steps. Preliminary to E are done; F, Migration Planning, is under way. Tick a step to mark it done." },
        { go: "#/project/p-master/governance", el: "ptab-governance", title: "Governance log", text: "Every architecture decision and dispensation, with who decided and when." },
        { go: "#/project/p-master/signoff", el: "sign", title: "Sign-off", text: "The Implementation and Migration Plan is waiting. Press Sign to sign it off." },
      ] },
    { id: "stakeholders", area: "Projects", title: "Stakeholder map", summary: "Stakeholders and their concerns on a power and interest grid.",
      steps: [
        { go: "#/project/p-master/stakeholders", el: "power-interest", title: "Power and interest", text: "Each stakeholder placed by power and interest. Top right: manage closely. Hover for their concern." },
      ] },
    { id: "new-project", area: "Projects", title: "Start a new project", summary: "A project from a template, with its model copied from another.",
      steps: [
        { go: "#/project-admin/list", el: "new-project", title: "Project Admin › Projects", text: "Every project. Press + New project to start one." },
        { run: () => window.EAX.newProject(), el: "modal", title: "New project", text: "Name it, choose a template and a model to start from. Press Create the project: you land on its page." },
      ] },
    { id: "grid", area: "Models", title: "Edit in the grid", summary: "Change values like a spreadsheet, add a row, save and commit.",
      steps: [
        { go: "#/model/m-master/grid/Capability", el: "type-list", title: "Pick a type", text: "Every entity type, by layer, with how many the model has." },
        { el: "grid", title: "The grid", text: "Click any cell and type: the Maturity of Claims Management, say. Changed cells are kept until you save." },
        { el: "grid-add", run: () => { window.EAX.addRow(); const c = document.querySelector("#grid tr.new td[data-col='Name']"); if (c) c.textContent = "Claims Analytics"; const l = document.querySelector("#grid tr.new td[data-col='Level']"); if (l) l.textContent = "2"; const mt = document.querySelector("#grid tr.new td[data-col='Maturity']"); if (mt) mt.textContent = "1"; }, title: "+ Row", text: "A new row at the end: here Claims Analytics is typed in for you." },
        { el: "mtab-changes", run: () => { const b = document.querySelector('[data-demo="grid-save"]'); if (b) b.click(); }, title: "Save", text: "Saved for you: the new row went to Uncommitted changes (see the count on the tab). Only you see it until you commit." },
        { go: "#/model/m-master/changes", el: "commit", title: "Commit", text: "Your saved changes, waiting. Give a message and press Commit: now everyone sees them." },
      ] },
    { id: "entity", area: "Models", title: "An entity and its links", summary: "Details, relations, rules, history and its neighbourhood graph.",
      steps: [
        { go: "#/model/m-master/grid/ApplicationComponent", el: "grid", title: "Open an entity", text: "The ↗ at the start of a row opens the entity. We open Guidewire ClaimCenter." },
        { go: () => entityHash("Guidewire ClaimCenter"), el: "entity-tabs", title: "Its tabs", text: "Details, relations, rules, history and its graph." },
        { go: () => entityHash("Guidewire ClaimCenter", "relations"), el: "relations", title: "Relations", text: "What it serves, realises and accesses, and what serves it. Click any name to go there." },
        { go: () => entityHash("Guidewire ClaimCenter", "graph"), el: "graph", title: "Graph", text: "Its neighbourhood. Click a neighbour to walk on." },
      ] },
    { id: "views", area: "Models", title: "Standard views", summary: "Layered, capability, process and motivation views drawn from the model.",
      steps: [
        { go: "#/model/m-master/views/layered", el: "diagram", title: "Layered view", text: "Processes, the applications that serve them, their services and the technology below. Click a box to open it." },
        { el: "view-pick", title: "Other views", text: "Capability map, claims process, motivation: each drawn from the model as it is now." },
        { go: "#/model/m-master/views/claims-flow", el: "diagram", title: "Claims process", text: "Who does each step of a claim and which applications serve it." },
      ] },
    { id: "heatmap", area: "Reports", title: "Capability heat map", summary: "Capabilities coloured by maturity, with what matters most starred.",
      steps: [
        { go: "#/model/m-master/reports/heatmap", el: "heatmap", title: "Heat map", text: "Red is low maturity. Claims Management, First Notice of Loss and Fraud Detection are red and starred: the transformation's focus." },
      ] },
    { id: "portfolio", area: "Reports", title: "Application portfolio (TIME)", summary: "Tolerate, invest, migrate or eliminate, by business and technical fit.",
      steps: [
        { go: "#/model/m-master/reports/portfolio", el: "portfolio", title: "TIME quadrant", text: "Each application by technical fit (across) and business fit (up). PAS-90 sits in Migrate; the commission engine in Eliminate." },
        { go: "#/model/m-master/reports/cost", el: "cost", title: "What they cost", text: "The same applications by annual cost, with the total." },
      ] },
    { id: "roadmap", area: "Reports", title: "Roadmap", summary: "Work packages on a timeline across the plateaus.",
      steps: [
        { go: "#/model/m-master/reports/roadmap", el: "roadmap", title: "Roadmap", text: "Transition 2027 and Target 2028, and the work packages that get there, with their budgets." },
        { go: "#/model/m-master/reports/risks", el: "risks", title: "Risk register", text: "The risks in the model, highest score first, with owner and mitigation." },
      ] },
    { id: "compare", area: "Analysis", title: "Compare models", summary: "The claims baseline against its target: what is new, changed and gone.",
      steps: [
        { go: "#/compare", el: "left", title: "Baseline (left)", text: "Claims Modernisation: Baseline, locked as it was in 2026." },
        { el: "right", title: "Target (right)", text: "Claims Modernisation: Target, the 2028 design." },
        { go: "#/compare?left=m-claims-base&right=m-claims-target&run=1", el: "compare-totals", title: "The result", text: "Ten new entities (WhatsApp, fraud scoring and the work to build them), two changed, nothing eliminated." },
        { el: "compare-result", title: "Each difference", text: "What changed in each: Guidewire's annual cost and First Notice of Loss's maturity. Untick Hide kept to see the rest." },
      ] },
    { id: "library", area: "Libraries", title: "Start from a library model", summary: "The HR reference model from an industry pack, copied with its data.",
      steps: [
        { go: "#/library", el: "packs", title: "Industry packs", text: "Packs from GitHub: installed, with an update, or new." },
        { go: "#/library/m-hr/pack", el: "pack-tiles", title: "What the pack holds", text: "Read me first, the book, the metamodel workbook, the template and the reference model." },
        { el: "create-from", title: "Create a model from this", text: "A library model is read-only. Press Create a model from this to get your own copy." },
        { run: () => window.EAX.newModel("m-hr"), el: "nm-with-data", title: "With the data", text: "Every entity and relationship comes across. Press Create: your copy opens, ready to change." },
      ] },
  ];

  function entityHash(name, tab) {
    const m = window.EAX.state().models.find((x) => x.id === "m-master"); const e = m.ents.find((x) => x.name === name);
    return `#/model/m-master/entity/${e ? e.id : ""}${tab ? "/" + tab : ""}`;
  }

  // ---------------------------------------------------------------- the tour
  let cur = null, at = 0;
  function find(el) { return el ? document.querySelector(el.startsWith("#") || el.startsWith(".") || el.includes("[") ? el : `[data-demo="${el}"]`) : null; }
  function clear() { document.querySelectorAll(".tour-hole,.tour-box").forEach((x) => x.remove()); }
  function show() {
    clear(); const d = cur; const s = d.steps[at];
    const go = typeof s.go === "function" ? s.go() : s.go;
    const paint = () => {
      const open = document.querySelector(".modal-back");
      if (s.run) { if (!(open && find(s.el))) s.run(); }        // a dialog already open for this step is kept
      else if (open) open.remove();
      const target = find(s.el);
      if (target) target.scrollIntoView({ block: "center", behavior: "instant" });
      setTimeout(() => place(target, d, s), 60);
    };
    if (go && location.hash !== go) { document.addEventListener("eax:rendered", function once() { document.removeEventListener("eax:rendered", once); setTimeout(paint, 30); }); location.hash = go; }
    else paint();
  }
  function place(target, d, s) {
    clear();
    const box = document.createElement("div"); box.className = "tour-box"; box.dataset.demo = "tour-box";
    box.innerHTML = `<div class="t">${d.title} · step ${at + 1} of ${d.steps.length}</div><h4>${s.title}</h4><div>${s.text}</div>
      <div class="nav"><button onclick="EAX_TOUR.stop()">Close</button>${at ? `<button onclick="EAX_TOUR.back()">Back</button>` : ""}<button class="primary" onclick="EAX_TOUR.next()">${at === d.steps.length - 1 ? "Finish" : "Next"}</button></div>`;
    document.body.appendChild(box);
    if (target) {
      const r = target.getBoundingClientRect(); const hole = document.createElement("div"); hole.className = "tour-hole";
      Object.assign(hole.style, { left: r.left - 6 + "px", top: r.top - 6 + "px", width: r.width + 12 + "px", height: Math.min(r.height, innerHeight - 40) + 12 + "px" });
      document.body.appendChild(hole);
      const below = r.bottom + 14 + box.offsetHeight < innerHeight;
      box.style.left = Math.max(10, Math.min(innerWidth - 360, r.left)) + "px";
      box.style.top = (below ? r.bottom + 14 : Math.max(10, r.top - box.offsetHeight - 14)) + "px";
    } else { box.style.left = innerWidth / 2 - 170 + "px"; box.style.top = innerHeight / 3 + "px"; }
  }
  window.EAX_TOUR = {
    start(id) { cur = DEMOS.find((x) => x.id === id); at = 0; window.__tour = true; show(); },
    next() { if (at < cur.steps.length - 1) { at++; show(); } else this.stop(true); },
    back() { if (at) { at--; show(); } },
    stop(done) { clear(); window.__tour = false; if (done) window.EAX.toast(`Demo finished: ${cur.title}`); cur = null; },
  };
  window.addEventListener("resize", () => cur && show());
  window.EAX_DEMOS = DEMOS;
})();

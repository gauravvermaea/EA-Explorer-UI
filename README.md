# EA Explorer · UI prototype

A clickable prototype of EA Explorer's screens with sample data. Nothing to install and no server: **double-click
`index.html`** (or open it in any browser). It runs from the file alone.

## What is in it

**Protea Insurance** (an invented South African insurer, the same company the tutorials use).

| | Projects | Models |
|---|---|---|
| 🏛 | **Master Demo Project**: every tab filled in (phases, charter, stakeholders, key questions, principles, governance log, tasks, plan, sign-off, documents) | **Master Demo Model**: every one of the 20 entity types filled in, with relationships, views and reports. 104 entities, 110 relationships |
| 📋 | Claims Modernisation | Claims Modernisation: Baseline (locked) and Claims Modernisation: Target |
| ☁ | Cloud Migration 2027 | Cloud Migration Landscape |
| 📚 | (library) | HR reference model (Soetdoring Group), from the HR starter pack |

You can click through every screen and use the following:

- **Edit in the grid:** change cells, **+ Row**, **Save**, then **Commit** in Uncommitted changes.
- **Entities:** details, relations, rules, history and a graph you can walk.
- **Standard views:** layered, capability map, claims process and motivation, drawn from the model.
- **Reports:** capability heat map, application portfolio (TIME), roadmap, application cost and risk register.
- **Compare models:** the claims baseline against its target.
- **Model library:** industry packs, and **Create a model from this**.
- **New projects and models:** create them, then tick ADM steps and sign deliverables off.

Changes stay in the browser tab; **Reset demo data** in the yellow band puts the sample back.

## Demos

**▶ Demos** (top right) lists a guided, clickable tour for each function: it opens the page, points at what to look at,
and says what it does. Press **Next**, or click around at any step.

## The rule

Every new UI function in EA Explorer gets a clickable demo here (owner, 28 Dec 2026: "Moving forward I want all new UI
functions to have clicable demos"). See [CLAUDE.md](CLAUDE.md) for how to add one.

## Files

| File | What it is |
|---|---|
| `index.html` | The page: open it |
| `css/app.css` | The look: EA Explorer's own colours and spacing |
| `js/data.js` | The sample data: the metamodel, the five models, the three projects |
| `js/app.js` | Every screen and the router (`#/project/p-master/phases`, `#/model/m-master/grid/Capability` …) |
| `js/demos.js` | The demos and the tour that plays them |
| `tests/prototype.test.mjs` | The checks: `node --test` in this folder (Node 18 or later, nothing to install) |

Everything here is invented sample data. Licence: see [LICENSE](LICENSE).

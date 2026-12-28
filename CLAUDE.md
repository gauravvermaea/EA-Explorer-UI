# EA Explorer clickable demo: for whoever works on it

This folder is built, never edited by hand: index.html, app.js, app.css and favicon.svg come from the EA Explorer
repository (EA-Enterpise on the owner's laptop), `services/web/demo/build.mjs`, which builds the product's own screens
(services/web/src) with the demo's API in the browser (services/web/demo/api) and its sample data (seed.json, made from
the product's seed by make_seed.py). Signed in as the EA Administrator (a Super Admin) by demo/stubs/keycloak.js.

The rule (owner, 28 Dec 2026: "Moving forward I want all new UI functions to have clicable demos"; D1328, D1329): every new
screen or function in EA Explorer works here too. Its answers go in services/web/demo/api (the shapes of the API's own
code), its sample data in the Master Demo Project and Master Demo Model, then the demo is built again into this folder.
A call the demo has no answer for says so on the screen ("This is not in the demo yet"); none may crash a screen.

The owner: write files only, never install or run things for him; he pushes with push-demo.ps1. Everything is invented.

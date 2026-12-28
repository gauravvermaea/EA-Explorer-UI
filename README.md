# EA Explorer · clickable demo

EA Explorer's own screens, signed in as the EA Administrator (a Super Admin), working on sample data in the browser.
Nothing to install and no server: open **index.html**, or the website:
[gauravvermaea.github.io/EA-Explorer-UI](https://gauravvermaea.github.io/EA-Explorer-UI/).

Every screen is the product's own; what the server would answer is answered in the browser from the sample data, and
what you change stays in the tab until you reload it.

To see these screens explained, watch the 30-minute demo: [youtu.be/N18JiQhTgUY](https://youtu.be/N18JiQhTgUY).

## The sample data

Protea Insurance, the product's invented insurer:

| Projects | Models |
|---|---|
| **Master Demo Project**: the TOGAF ADM with every phase's steps, deliverables and documents, people, principles, key questions, stakeholders and sign-off | **Master Demo Model**: Protea's whole architecture on ArchiMate 4, 308 entities and 604 relationships in every layer |
| Claims Modernisation | Claims Modernisation: Baseline (locked) and Target |
| Cloud Migration 2027 | Cloud Migration Landscape |
| | HR reference model (Soetdoring Group), in the model library |

People and access come from a demo Keycloak: **System Admin › Users and roles**, and **Change in Keycloak** opens its
console (details, credentials, role mapping, groups).

## How it is made

From the EA Explorer repository: `services/web/demo` holds the demo's API in the browser, its sample data (made from the
product's own seed by `make_seed.py`) and `build.mjs`, which builds the screens with it into this folder. Every new screen
in EA Explorer comes here with the data it needs (EA Explorer decision D1329). Licence: see [LICENSE](LICENSE).

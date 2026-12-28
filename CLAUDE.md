# EA Explorer UI prototype: for whoever works on it

A static, clickable prototype of EA Explorer (code: gauravvermaea/EA-Explorer, folder EA-Enterpise on the owner's laptop).
Plain HTML, CSS and JavaScript: no build, no packages, no server. It must keep opening by double-clicking index.html.

## The rule: every new UI function gets a clickable demo

Owner, 28 Dec 2026: "Moving forward I want all new UI functions to have clicable demos". When EA Explorer gets a new
screen or a new function on a screen, this prototype gets the following in the same piece of work:

1. **The screen**, in `js/app.js`:
   - a render function and a route in `ROUTES`;
   - the real screen's own words (menu labels, tab names, buttons);
   - a menu entry in `MENUS` where EA Explorer has one.
2. **Its sample data**, in `js/data.js`. The Master Demo Project and Master Demo Model always carry everything, so any demo
   can use them.
3. **A demo**, in `js/demos.js`: one entry with steps. Each step has:
   - `go`: the page;
   - `el`: a `data-demo` name the screen sets;
   - `title` and `text`: what it shows and what to do;
   - optionally `run`: open a dialog or fill a cell.
4. **The checks**: `node --test` must pass. It fails when a page has no demo going to it, when a step goes to a page that
   does not exist, or when a step points at a `data-demo` name no screen sets. Only the plain lists in `LISTS` are exempt.

Keep a `data-demo` name when a screen changes: the demos find things by it.

## How the owner works

- Write the files; never install or run things on his machine. He commits and pushes; `push-prototype.ps1` does it.
- Everything is invented: no real people, clients or data. Protea Insurance is the tutorials' sample insurer.
- Changes stay in memory (Reset demo data puts the sample back). Keep it that way: no localStorage, no server.

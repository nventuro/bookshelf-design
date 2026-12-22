# bookshelf-design

Planner for a petiribí and black iron bookshelf: 3D view, front view and a dimensioned plan, in Argentine Spanish.

- `index.html`: the whole planner, in Spanish or English (the ES/EN switch at the top right; Spanish to start with). Open it in a browser; it loads three.js 0.147 from jsDelivr, so it needs internet. Designs are saved in the browser's local storage.
- `designs/`: designs the planner can open. `?d=name` opens `designs/name.json`, and a first visit opens `living-room`. The page has to be served over HTTP for this, as on the site: opened as a file, it starts from its built-in sample.
- `tests/`: Playwright tests in six files by topic: `editing`, `contents`, `furniture`, `plan`, `saved` and `text`. Run `npm install` once, then `npm test`, which runs them three at a time and takes about 5 minutes: software WebGL is slow. `tests/run.sh plan text` runs just those files, and `node tests/plan.cjs feet` just the sections whose name contains "feet".
  - `tests/pw.cjs` writes `tests/page.html`, the page plus a `window.__t` handle the tests use to read the planner's state.
  - `tests/fixtures/`: a full design (`mine.json`), designs saved in older formats (`saved-v*.json`) for the migration tests, and two images for the picture upload.

Every push runs the tests on GitHub Actions, one runner per test file. On `main`, once they pass, the page is deployed to GitHub Pages: https://nventuro.github.io/bookshelf-design/

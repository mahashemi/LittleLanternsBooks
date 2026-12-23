# Project structure

This repository keeps the GitHub Pages entrypoint at the repository root and groups browser code, source documentation, build tools, and content by responsibility.

## Top-level layout

```text
/
├── index.html                 # Static application entrypoint
├── README.md                  # Project overview and local setup
├── LICENSE
├── css/                       # Browser stylesheets
├── js/                        # Browser JavaScript and generated reader data
├── assets/                    # Flags, illustrations, and other static media
├── content/                   # Request-driven reading catalogue and page payloads
├── data/                      # Canonical structured source data
├── docs/                      # Roadmap, sources, standards, and taskboards
├── scripts/                   # Build, import, validation, and maintenance tools
├── _tools/                    # Source files used to generate reading content
└── .github/workflows/          # CI and GitHub Pages deployment
```

## Stylesheet ownership

| File | Responsibility |
| --- | --- |
| `css/styles.css` | Global application styles, route visibility, and shared layout. Loaded by `index.html`. |
| `css/reader-layout.css` | Reading view, story stage, reader controls, and responsive reader layout. |
| `css/responsive-cleanup.css` | Responsive refinements and cleanup for the reading experience. |
| `css/reader-visuals.css` | Reading-stage visual treatment. |
| `css/reader-toolbar-final.css` | Final reader-toolbar cascade layer. It loads after the other deferred reader stylesheets. |
| `css/sahifa-experience.css` | Sahifa experience styling. |
| `css/learner-language.css` | Learner-language controls and translations styling. |
| `css/speaking-practice.css` | Speaking-practice styling. |

**Reader route rule:** any rule that makes the reading view visible must be scoped to `#readingView.active`. Do not use an unqualified `#readingView` selector for `display`, especially inside media queries. The inactive view must remain hidden on every viewport and orientation.

The app loads the reader styles on demand. The final toolbar stylesheet is deliberately loaded after the other reader styles; preserve that order when changing the loader.

## Browser JavaScript ownership

| File | Responsibility |
| --- | --- |
| `js/app.js` | Application routing, shared state, lazy asset loading, and request-driven reading content. |
| `js/reader-layout.js` | Reader layout behavior. |
| `js/reading-enhancements.js` | Reading enhancements such as word meanings and related interactions. |
| `js/flags-data.js` / `js/flags.js` | Flag data and flag-learning experiences. |
| `js/learner-language.js` | Learner-language support. |
| `js/sahifa-experience.js` | Sahifa experience behavior. |
| `js/speaking-practice.js` | Speaking-practice behavior. |
| `js/sahifa-content.js` | Generated browser data for the Sahifa reader. Do not edit by hand; regenerate with `node scripts/import-sahifa.mjs`. |

Feature modules and their stylesheets are loaded on demand by `js/app.js`. Keep that loading lazy unless there is a measured reason to change it.

## Build and validation

- `scripts/build-reading-content.mjs` builds the request-driven reading catalogue and page files.
- `scripts/import-sahifa.mjs` imports the Sahifa source and generates `js/sahifa-content.js` plus the canonical data file.
- `scripts/validate-*.mjs` contains focused regression checks. `validate-responsive-route-visibility.mjs` scans every stylesheet for inactive-reader display overrides; `validate-desktop-reader.mjs` checks desktop and short-viewport rules. Update these when source paths or behavior contracts change.
- `.github/workflows/pages.yml` runs syntax checks, validation, content preparation, and deployment.

When moving or renaming a runtime file, update all of the following together: `index.html` if it is an eager asset, the lazy loader in `js/app.js`, build/import scripts, CI syntax-check and commit paths, and regression tests. Keep `index.html`, `README.md`, `LICENSE`, `assets/`, `content/`, `data/`, `docs/`, `scripts/`, and `_tools/` at the root.

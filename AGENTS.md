# herdr-golden-ratio

## What this is

A herdr-app mod that keeps the focused pane large. After the focus settles on a pane, the mod resizes its tab so the focused pane gets the golden ratio (0.618) of each axis it shares with siblings. It has no visible output. Etienne and anyone who installs the mod by clone and symlink use it.

## Domain

Terms are in `GLOSSARY.md`: axis, focus path, golden ratio, step, drift, settle run, applied state, host module, module stub. Use them in code, tests and docs.

- `plan` is pure: a tab tree, a pane id and the settings give a list of steps. `planFor` adds the document and the live panes, and returns no step for a zoomed or drifted tab.
- `Controller` debounces focus changes and supersedes older runs by token. A settle run retries once when the document lags; a machine space is never retried.
- The same applied state again submits nothing, even when the pass changed no weight.
- `mod.json` is `{"place":"none"}`: herdr-app runs the mod only where a layout places it.

## Commands

- `npm ci` — install ESLint.
- `npm test` — `node --test` with a resolve hook that maps `herdr` and `gpui-kit` to the throwing stubs in `test/stubs/`.
- `npm run lint` — ESLint.
- `herdr-app check mods/golden-ratio` — proves the mod loads. Needs herdr-app, so it runs locally (lefthook pre-push), never in CI.

## Gotchas

- `main.js` is one file and imports only `herdr` and `gpui-kit`. herdr-app refuses a path import (`./`, `../`, `/`) from a linked mod folder. `test/single_file.test.js` enforces this. Export testable logic from `main.js`.
- The runtime is QuickJS: no Node APIs, no `setTimeout`. Optional catch binding (`catch {`) works.
- Every stub export throws, so a test never touches the app. The `GoldenRatio` view glue has no test.
- herdr-app writes `jsconfig.json` and `*.d.ts` into every mod folder it loads. Both are git-ignored.
- A symlinked mod folder is not watched. After a change, restart herdr-app or relink.
- Never tag or release from a feature branch. The coordinator tags `X.Y.Z` (signed) after merge.

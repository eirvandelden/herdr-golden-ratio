# Plan: Move golden-ratio into herdr-golden-ratio

Author: Etienne van Delden de la Haije. Status: accepted (2026-12-15). Type: refactor. Delivery: autonomous. Codex: no.

## Problem

The `golden-ratio` herdr-app mod lives as stowed files in the dotfiles `herdr-app` package (`herdr-app/.config/herdr-app/mods/golden-ratio/{main.js,mod.json}`). Its test is the Ruby file `test/herdr_app_golden_ratio_test.rb` in dotfiles, which needs Ruby and the dotfiles helpers `herdr_app_mod_copy.rb` and `isolated_git.rb`. Nobody else can install the mod. It has no release and no version to pin or to go back to. The dotfiles change `herdr-right-sidebar-layout` (accepted 2026-12-11) pins the mod at `eirvandelden/herdr-golden-ratio@0.1.0:mods/golden-ratio` and waits for this repository's first pull request.

## Proposed outcome

- The default branch of `eirvandelden/herdr-golden-ratio` holds `mods/golden-ratio/main.js` and `mods/golden-ratio/mod.json`, with the same behaviour as the dotfiles copy.
- Its tests run with node alone (`npm test`) and pass; a contributor needs no Ruby.
- `npm run lint` passes; CI runs lint and test on every pull request and on `main`.
- `CHANGELOG.md` and `package.json` record version `0.1.0`, ready for the coordinator's signed tag.
- `AGENTS.md`, `GLOSSARY.md` and `REVIEW.md` describe the mod for later changes and reviews.

## Affected users and systems

- Etienne, through the dotfiles install task that clones this repository at `0.1.0` (a later dotfiles change).
- Anyone who installs the mod from GitHub.
- The coordinator pane of `herdr-right-sidebar-layout`, which tags `0.1.0` and creates the GitHub Release after merge.
- GitHub Actions on this repository (new CI workflow).

## Constraints

- Do not tag or release. The coordinator tags `0.1.0` (signed) and creates the GitHub Release after merge.
- Never run stow. Do not touch the dotfiles repository; its copy of the mod and the Ruby test stay until the dotfiles change removes them.
- `main.js` imports only the host modules `gpui-kit` and `herdr`. herdr-app refuses a path import (`./`, `../`, `/`) from a linked mod folder.
- The runtime is QuickJS: no Node APIs, no `setTimeout`. Optional catch binding (`catch {`) is ES2019 and QuickJS supports it.
- `mod.json` is `{"place":"none"}`: herdr-app runs the mod only where a layout places it. After the dotfiles change no layout places it. That is accepted until the later run-on-active-layout change.
- No linter disable comment, no linter config edit to pass, no skipped test.
- Approved permissions: npm devDependencies `eslint` and `@eslint/js` (as herdr-space-finder); `.github/workflows/ci.yml` (playbook rule 13, approved in the interview). No gems, system tools, migrations or deploy files.

## In scope

- `mods/golden-ratio/mod.json`, byte-identical to the dotfiles copy.
- `mods/golden-ratio/main.js`, identical to the dotfiles copy except two edits: the four `catch (error)` blocks become `catch`, and header line 3 says the node tests stub the host modules instead of "through a mod copy".
- The 32 Ruby tests ported one-to-one to `node:test`: `test/planner.test.js` (18 tests of `plan`, `drifted`, `planFor`) and `test/controller.test.js` (14 tests of `Controller`), same cases, same expected values, same tolerance (0.001).
- `test/single_file.test.js`: `main.js` imports only `herdr` and `gpui-kit`. Adapted from herdr-space-finder: `HOST = ["herdr", "gpui-kit"]` and `specifiers.length === 2`.
- `test/stubs.test.js`: every stub export throws when called (functions) or constructed (`View`).
- `test/imports.js` and `test/hooks.test.js`, added by review round 1 fixes (see `## Files that change`).
- Test harness, a resolve hook as herdr-space-finder has: `test/hooks.js` (a synchronous `resolve`), `test/register.js` (calls `registerHooks` from `node:module`; herdr-space-finder's `module.register()` is deprecated on node 26, DEP0205), `test/helpers.js` (shared builders), `test/stubs/herdr.js`, `test/stubs/gpui-kit.js`.
- Tooling as herdr-space-finder: `package.json` (version `0.1.0`), `package-lock.json`, `eslint.config.js` (identical to herdr-space-finder's), `.gitignore` (herdr-space-finder's, plus `jsconfig.json`), `lefthook.yml` (pre-push `herdr-app check mods/golden-ratio`), `.claude/settings.json`.
- `.github/workflows/ci.yml` as herdr-space-finder's (`npm ci`, `npm run lint`, `npm test`).
- `CHANGELOG.md` with a `## 0.1.0 - <date deliver opens the pull request>` section.
- `AGENTS.md` with `CLAUDE.md` symlinked to it, modelled on herdr-space-finder. `REVIEW.md` adapted for JavaScript: a signature is a `//:` comment; no RBS and no N+1 lines; moved code keeps its current comments. `GLOSSARY.md` gets the agreed terms when the plan is accepted.

## Out of scope

- README, preview, licences, RECIPE.md (their own plans). `package.json` carries no `license` field until the licence plan.
- Dependabot and Dependabot auto-merge (go with a later tooling plan).
- Running the mod on the active layout (a later pull request and release).
- Git history of the moved files.
- Tagging and releasing `0.1.0`.
- Any change to the dotfiles repository, its Ruby test or its helpers.
- Any behaviour change of the mod; any test of the `GoldenRatio` view glue (the Ruby test has none).

## Acceptance criteria

- `herdr-app check mods/golden-ratio` passes in this repository.
- `npm test` runs 38 tests (the 32 ported tests, three import tests, the stub test and two resolve-hook tests; review rounds 1 and 2 added four), and all pass, without a deprecation warning. Example: a side-by-side pair focused on the left pane gives that pane weight 0.618 and its sibling 0.382.
- Each Ruby test has one node test that states the same behaviour with the same inputs and expected values. Example: Ruby `test_failed_read_retries_once_then_stays_quiet` becomes `failed read retries once then stays quiet`, with two document reads and no `layout.resize` run.
- A path import in `main.js` (for example `import x from "./x.js"`) fails `npm test`.
- `npm run lint` passes with the same ESLint config as herdr-space-finder and no disable comment.
- `mod.json` equals the dotfiles copy; `main.js` differs from it only in the four catch bindings and header line 3.
- A host-module function that a test calls, or `View` that a test constructs, throws `host module <module>.<name> called in a node test`, so a test never touches the app by accident. `class GoldenRatio extends View` still loads.
- After herdr-app loads or checks the mod, `git status` shows no `jsconfig.json` and no `*.d.ts`.
- `package.json` has version `0.1.0`; `CHANGELOG.md` has a `## 0.1.0 - YYYY-MM-DD` section in Keep a Changelog form; the repository has no tag.
- `npm run lint` passes on the test files too, with no `setTimeout` global and no unused helper.
- CI runs lint and test on the pull request and passes.

## Flagged concerns

- "Move the test unchanged" conflicts with "no Ruby for contributors". Side chosen: port the test to `node:test`, one-to-one.
- "Move `main.js` unchanged" conflicts with "lint green with herdr-space-finder's ESLint config, no config edit to pass". Side chosen: drop the four unused catch bindings and fix the stale header comment; behaviour unchanged.
- "CI out of scope" conflicts with autonomous delivery's green-CI step. Side chosen: add CI in this change.

## Decisions

- This repository is `eirvandelden/herdr-golden-ratio`, public, released as a separate herdr-app mod like `herdr-space-finder` — prior art for layout, tooling and changelog.
- The first pull request moves `mods/golden-ratio` without git history — a plain move.
- Semver: `CHANGELOG.md` in Keep a Changelog form, version in `package.json`, first release `0.1.0`; dev tooling as herdr-space-finder has it is approved — others and Etienne can go back to an older version.
- Ignore `jsconfig.json` and `*.d.ts` — herdr-app generates them in every mod folder it loads.
- Running on the active layout is a later pull request and release; the dotfiles change does not wait for it — the layout split does not depend on it.
- Port the Ruby test to `node:test` instead of moving it unchanged — contributors need only node, not Ruby.
- Type refactor — code moves without behaviour change.
- Deliver autonomously, with a Claude critique and a Claude review, no Codex — Etienne's choice for this repository.
- Add `AGENTS.md`, `GLOSSARY.md` and `REVIEW.md` — the reviewer and later plans have domain terms and review policy from the start.
- Add the import test `test/single_file.test.js` — CI cannot run `herdr-app check`, so a path import must fail `npm test`.
- Split the port into `test/planner.test.js` and `test/controller.test.js` — mirrors the Ruby classes, one file per concern.
- Drop the four unused `catch` bindings and fix header line 3 of `main.js` — lint green without a config edit, and the comment would be wrong from day one.
- Add CI in this change — autonomous delivery waits for green CI.
- Design A, herdr-space-finder's resolve hook with throwing stubs — one test pattern across Etienne's herdr repositories.
- Write all nine Domain terms to `GLOSSARY.md` — code, tests and docs share one vocabulary.
- The riskiest part is a port that loses assertions — the mutation check and the 32-name mapping are the main mitigation, and the reviewer checks the port test by test against the Ruby file.

## Open questions

None.

## Design

### Domain terms

Agreed for `GLOSSARY.md`, written at acceptance in its own commit:

- **Axis** — a `row` or `column` container of a tab tree; a `stack` is no axis.
- **Focus path** — the containers from the tab root down to the focused pane.
- **Golden ratio** — the `ratio` setting, default 0.618: the share of an axis that the focused branch gets, split as ratio^(1/n) over the n containers of that axis type on the focus path.
- **Step** — `{id, weight}`, one `layout.resize` command.
- **Drift** — the focused tab is missing from the document, or its leaf set differs from the live panes.
- **Settle run** — the debounced callback that reads the document and submits the steps for the focus it was scheduled for.
- **Applied state** — the focus key plus the tab's zoom state of the last settle run that submitted; the same state again submits nothing.
- **Host module** — a module herdr-app gives a mod at run time (`herdr`, `gpui-kit`); node cannot resolve it.
- **Module stub** — a test file the resolve hook maps a host module to; every export throws when called.

### Diagrams

Before (dotfiles):

```mermaid
flowchart LR
  rb["test/herdr_app_golden_ratio_test.rb (minitest)"] --> copy["HerdrAppModCopy: temp main.mjs + node_modules stubs"]
  rb --> ig["isolated_git.rb (unused)"]
  copy --> node["node -e script per test, JSON out"]
  node --> main["mods/golden-ratio/main.js"]
```

After (this repository):

```mermaid
flowchart LR
  npm["npm test: node --import ./test/register.js --test"] --> hook["test/hooks.js resolve hook"]
  hook --> stubs["test/stubs/herdr.js, gpui-kit.js"]
  npm --> pt["test/planner.test.js"]
  npm --> ct["test/controller.test.js"]
  npm --> st["test/single_file.test.js"]
  pt --> main["mods/golden-ratio/main.js"]
  ct --> main
  main -.->|"host imports"| stubs
```

### Signatures

Not affected: `main.js` keeps its exports and their current comments (`plan`, `drifted`, `planFor`, `Controller`, default `GoldenRatio`); this change adds no `//:` comment to moved code.

Test code, ported from the Ruby `NodeRunner` helpers and the JS prelude:

- `test/helpers.js` (not matched by the `test/*.test.js` glob): `block(id, size?)`, `row(id, ...children)`, `column(id, ...children)` (sized variants take a `{ size }` last argument as the Ruby keyword does), `stack(id, ...children)`, `document(root, { machine, tab })`, `paneInfos(ids, { tab, zoomed, focused })`, `focusOn(pane, { tab })`, `options()`, `assertSteps(expected, actual)` (ids equal, weights within 0.001).
- `test/planner.test.js`, module-local: `nodes(tree)`, `apply(tree, steps)`, `planForTree(tree, pane, opts)`.
- `test/controller.test.js`, module-local: `flush()` (uses `setImmediate`, a configured global), `harness({ focus, panes, documents, settings })` with the fake clock, `pairInput(overrides)`.
- The prelude's unused `leaves` is not ported. Test code uses `catch {` where the binding is unused.
- `test/stubs/herdr.js` exports exactly `exec`, `focused`, `panes`, `props`, `run`; `test/stubs/gpui-kit.js` exports exactly `View` (a class whose constructor throws) and `div`. These are the names `main.js` imports.
- `test/hooks.js`: `resolve(specifier, context, nextResolve)`, synchronous, maps only own keys of its stub map; `test/register.js`: `registerHooks({ resolve })`.
- `test/imports.js` (not matched by the test glob): `importSpecifiers(source)` `//: (String) -> Array[String]` — static, bare side-effect and dynamic import specifiers, also when an import shares a line with an earlier statement.

Not checked: JavaScript; no Steep. ESLint runs through `npm run lint`, lefthook and CI.

### Complexity

Not affected: no runtime path changes. The test suite runs in one node process instead of one node process per Ruby test.

### Invariants

1. `main.js` imports only host modules — `test/single_file.test.js`.
2. No test reaches the app: every stub function throws when called and `View` throws when constructed — `test/stubs/*.js`, proved by `test/stubs.test.js`.
3. The mod's behaviour equals the dotfiles copy — the one-to-one port, run against the moved `main.js`.

### Alternatives

- **A. Resolve hook and stub modules, as herdr-space-finder (chosen).** One toolchain across Etienne's herdr repositories; tests import `main.js` directly.
- **B. Node mod copy:** port `HerdrAppModCopy` to JS (temp folder with `main.mjs` and `node_modules` stubs). Rejected: more moving parts than a resolve hook, and differs from herdr-space-finder.
- **C. `mock.module` from `node:test`.** Rejected: still flagged experimental in node, and differs from herdr-space-finder.

## Design decisions

- The stubs throw on every call, as the Ruby module stubs do; herdr-space-finder's recording stubs are not needed, because the controller takes an injected host.
- `test/register.js` uses `registerHooks`, not herdr-space-finder's deprecated `module.register()`; it is still a resolve hook, so Design A holds.
- `jsconfig.json` is git-ignored, as the Decisions say, although herdr-space-finder commits its copy; herdr-app writes one into every mod folder it loads (`~/.config/herdr-app/mods/golden-ratio/` holds one).
- No architects ran: the change moves code and ports a test; the only design choice is the stub mechanism, which Etienne settled as A.

## Integration points

- herdr-app's mod loader and `herdr-app check`.
- The dotfiles install task, which later clones this repository at tag `0.1.0` and links `mods/golden-ratio`.
- GitHub Actions (`actions/checkout`, `actions/setup-node`, pinned by SHA as herdr-space-finder pins them).

## Files that change

- `mods/golden-ratio/mod.json` — moved, byte-identical.
- `mods/golden-ratio/main.js` — moved; four `catch` bindings dropped; header line 3 reworded.
- `test/planner.test.js` — 18 planner tests ported.
- `test/controller.test.js` — 14 controller tests ported, with the `harness` and fake clock from the Ruby prelude.
- `test/single_file.test.js` — import check.
- `test/stubs.test.js` — stub exports throw.
- `test/imports.js` — `importSpecifiers`, used by `test/single_file.test.js` (added in review round 1).
- `test/hooks.test.js` — the resolve hook maps host modules and passes `Object.prototype` keys on (added in review round 1).
- `test/register.js`, `test/hooks.js`, `test/stubs/herdr.js`, `test/stubs/gpui-kit.js` — harness.
- `test/helpers.js` — shared tree, document and pane builders, `options`, `assertSteps`.
- `package.json`, `package-lock.json`, `eslint.config.js`, `.gitignore` (plus `jsconfig.json`), `lefthook.yml` (`mods/golden-ratio`), `.claude/settings.json` — tooling.
- `.github/workflows/ci.yml` — CI.
- `CHANGELOG.md` — `0.1.0`.
- `AGENTS.md`, `CLAUDE.md` (symlink), `REVIEW.md` — repository docs.
- `GLOSSARY.md` — written at plan acceptance (glossary commit).

## Order of work

1. Tooling: `package.json`, `npm install` of `eslint` and `@eslint/js` (lockfile), `eslint.config.js`, `.gitignore`, harness files, stubs and `test/helpers.js`. Write `test/single_file.test.js` and `test/stubs.test.js`; run `npm test`. `single_file.test.js` fails (no `main.js` yet, ENOENT); `stubs.test.js` passes.
2. Move `mod.json` and `main.js` byte-identical; `npm test` green; `npm run lint` red on the four catch bindings.
3. Drop the four bindings and reword line 3; lint green.
4. `lefthook.yml` (with `mods/golden-ratio`), then `lefthook install`, so the hooks run on every later commit and push.
5. Port `test/planner.test.js`; run it; green; lint green.
6. Port `test/controller.test.js`; run it; green; lint green.
7. Prove the port bites: break `plan` (for example swap ratio and 1 − ratio) on a scratch edit; the planner tests fail; revert. Same for the controller retry (`attempt === 0`).
8. `.claude/settings.json`, `.github/workflows/ci.yml`.
9. `CHANGELOG.md` (dated the day `deliver` opens the pull request), `AGENTS.md`, `CLAUDE.md` symlink, `REVIEW.md` adapted for JavaScript.
10. `herdr-app check mods/golden-ratio`; `git status` shows no generated file.
11. Full `npm test` and `npm run lint`.

## Risks

- Riskiest (Etienne): a port that loses an assertion passes while testing less. Mitigation: one-to-one names and expected values, the mutation check in step 6, and review against the Ruby file.
- `herdr-app check` may write `jsconfig.json` and `*.d.ts` into `mods/golden-ratio`; `.gitignore` must cover both.
- Pinned action SHAs go stale without Dependabot (out of scope).
- The `0.1.0` changelog date is the day `deliver` opens the pull request; the coordinator tags after merge, so the tag date can be a few days later.
- `registerHooks` differs from herdr-space-finder's `register`; herdr-space-finder still prints DEP0205 and can follow later.
- Rejected: moving the Ruby test with copied helpers (needs Ruby, and the helper path differs anyway); a tailored ESLint config (a config edit to pass).

## Proof

- `herdr-app check mods/golden-ratio` passes → check: `herdr-app check mods/golden-ratio` (also lefthook pre-push).
- 38 tests pass without a deprecation warning → check: `npm test` (38 pass, 0 fail, no `DeprecationWarning` line).
- Test files lint green → check: `npm run lint`.
- Side-by-side pair gives 0.618 / 0.382 → `test/planner.test.js` `side-by-side pair gives the focused pane the golden ratio`.
- Each Ruby test has one node test with the same inputs and expected values → check: list of Ruby test names against node test names (32 pairs) in the delivery evidence; mutation check of order step 6.
- Failed read retries once then stays quiet → `test/controller.test.js` `failed read retries once then stays quiet`.
- A path import fails `npm test` → `test/single_file.test.js` `main.js imports only herdr and gpui-kit`.
- Lint passes without disable comment → check: `npm run lint`; `grep -rn eslint-disable mods test` finds nothing.
- `mod.json` equal, `main.js` differs only in the two edits → check: `diff` against the dotfiles copies.
- Stub exports throw → `test/stubs.test.js` `every host stub export throws`.
- No generated file in `git status` after `herdr-app check` → check: `herdr-app check mods/golden-ratio && git status --porcelain`.
- Version `0.1.0`, changelog section, no tag → check: `node -p "require('./package.json').version"`, `grep -E '^## 0\.1\.0 - [0-9]{4}-[0-9]{2}-[0-9]{2}$' CHANGELOG.md`, `git tag` empty.
- CI passes on the pull request → check: `gh pr checks`.
- Invariant: `main.js` imports only host modules, enforced by `test/single_file.test.js` → `test/single_file.test.js` `main.js imports only herdr and gpui-kit`.
- Invariant: no test reaches the app, enforced by the throwing stubs → `test/stubs.test.js` `every host stub export throws`.

Per changed file, the unit tests expected:

- `test/planner.test.js`: the 18 Ruby `PlannerTest` names in words — `plan ignores a pane that is not in the tree`, `single pane gets no step`, `zoomed tab gets no step`, `plan skips a container whose siblings have no weight`, `pane within min delta gets no step`, `side-by-side pair gives the focused pane the golden ratio`, `stacked pair gives the focused pane the golden ratio`, `nested layout balances every shared axis`, `repeated axis nesting multiplies to the golden ratio`, `plan keeps the relative weights of three siblings`, `px sibling is never in a step`, `plan returns only ids in the tree`, `plan is idempotent`, `drifted tab gets no step`, `plan for skips a pane of another tab`, `plan for skips a pane of a space with a machine`, `plan ignores a stack container`, `plan for reports a tab missing from the document as drift`.
- `test/controller.test.js`: the 14 Ruby `ControllerTest` names in words — `on focus ignores an unchanged focus`, `on focus skips the last applied pair`, `on focus swallows a throwing host`, `rapid focus changes submit one batch for the last pane`, `settings change ratio, debounce and min delta`, `invalid settings fall back to defaults`, `focus change during the document read submits nothing`, `failed read retries once then stays quiet`, `document that lags a split is retried`, `focus change emits layout resize commands from the document`, `document missing the fresh tab is retried then applied`, `machine space is never retried`, `unzooming the same pane rebalances`, `a no-op pass still marks the pair applied`.
- `test/single_file.test.js`: `main.js imports only herdr and gpui-kit`, `import specifiers include a bare side-effect import`, `import specifiers include a path import that shares a line with another statement`.
- `test/hooks.test.js`: `resolve maps a host module to its stub`, `resolve passes an Object.prototype key on to the next resolver`.
- `test/stubs.test.js`: `every host stub export throws` (each of `exec`, `focused`, `panes`, `props`, `run`, `div` when called, `View` when constructed, with the message `host module <module>.<name> called in a node test`).

Test setup: no fixtures. Tab trees, documents and pane lists are built by the ported helpers. The controller host is the ported `harness` with a fake clock (`after` queues callbacks, `fire` runs them and flushes promises). Host modules resolve to throwing stubs through `test/register.js`.

---
Domain skills applied: software-design, glossary, diagrams.

## Critique

### Round 1 (Claude, claude -p --model opus --permission-mode plan)

- Ported test helpers fail herdr-space-finder's lint: `setTimeout` in `flush`, unused `leaves`, an unused `catch (error)` binding → fixed (Signatures: `flush` uses `setImmediate`, `leaves` is not ported, test code uses `catch {`; new lint criterion)
- `every host stub export throws` cannot hold for `View`, which `main.js` extends at load; stub exports were unnamed → fixed (`View` is a class whose constructor throws; exact stub exports named; criterion, invariant and proof reworded)
- `.gitignore` "as herdr-space-finder" does not ignore `jsconfig.json`, and herdr-space-finder commits its copy → fixed (`.gitignore` adds `jsconfig.json` explicitly; the brainstorm Decision to ignore it stands, recorded in Design decisions)
- `module.register()` is deprecated on node 26 (DEP0205) → fixed (`test/register.js` uses `registerHooks`; criterion: no deprecation warning; risk noted)
- Order step 1 claimed `stubs.test.js` fails without `main.js` → fixed (step 1: only `single_file.test.js` fails, `stubs.test.js` passes)
- Test counts and In scope left out `test/stubs.test.js` → fixed (34 tests; `test/stubs.test.js` in In scope)
- Copied `single_file.test.js` asserts `>= 3` imports and lists `gpui-base` → fixed (`HOST = ["herdr", "gpui-kit"]`, `specifiers.length === 2`)
- Helpers duplicated across two test files and the helper list incomplete → fixed (`test/helpers.js` for shared builders; `nodes`, `apply`, `planForTree`, `flush`, `harness`, `pairInput` named per file)
- A copied `REVIEW.md` asks for RBS signatures and N+1 checks this plan cannot satisfy → fixed (`REVIEW.md` adapted for JavaScript; moved code keeps its current comments)
- `lefthook.yml` added but never installed, path unnamed → fixed (order step 4: `mods/golden-ratio` path, then `lefthook install`, after lint is green)
- The `0.1.0` changelog heading has no date or form → fixed (`## 0.1.0 - <date deliver opens the pull request>`; Proof grep matches a dated heading; risk noted)

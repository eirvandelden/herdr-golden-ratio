# Delivery account: move-golden-ratio

## Behaviour delivered

- `mods/golden-ratio/mod.json` is byte-identical to the dotfiles copy. `mods/golden-ratio/main.js` differs from it only in four `catch` lines without an unused binding and in header line 3, so behaviour is unchanged.
- The 32 Ruby tests run as `node:test` tests: 18 in `test/planner.test.js`, 14 in `test/controller.test.js`. They keep the same names, inputs, expected values and 0.001 tolerance. Host modules resolve through `registerHooks` to stubs whose exports throw.
- Six more tests:
  - Three import tests: `main.js` imports only `herdr` and `gpui-kit`, and the check also finds a bare import and an import on a shared line.
  - One stub test: every stub export throws.
  - Two resolve-hook tests.
- Tooling as in herdr-space-finder:
  - `package.json` at version `0.1.0`, ESLint, `.gitignore` (which also ignores `jsconfig.json`).
  - `lefthook.yml`, with a pre-push `npm test` and `herdr-app check mods/golden-ratio`.
  - `.claude/settings.json`.
  - CI in `.github/workflows/ci.yml`.
- `CHANGELOG.md` has `## 0.1.0 - 2026-12-16`. `AGENTS.md` and its `CLAUDE.md` symlink, `REVIEW.md` (adapted for JavaScript) and `GLOSSARY.md` (nine terms) are in place.
- No tag and no release. The coordinator tags `0.1.0` after the merge.

## Evidence

- `npm test`: 38 pass, 0 fail, no deprecation warning.
- `npm run lint`: green, with no disable comment.
- `herdr-app check mods/golden-ratio`: passed. Afterwards `git status` shows `jsconfig.json` and `gpui-kit.d.ts` as ignored only.
- Move diff: `cmp` and `diff` against the dotfiles copies show only the planned edits.
- Port mapping: all 32 Ruby test names map one-to-one. Two mutations failed tests and were then reverted:
  - focused weight `1 - target` failed 14 tests;
  - the retry `attempt === 1` failed 3 tests.
- The lefthook pre-push ran `npm test`, `herdr-app check` and eslint on every push. All passed.
- Version `0.1.0`, a dated changelog section, and `git tag` is empty.

## Review outcome

Four Claude reviewer rounds; Codex was not used (`Codex: no`).

- Round 1 had 3 findings, all fixed:
  - Important: a bare side-effect path import got past the import test.
  - Nit: the new test exports had no signature comments.
  - Nit: the resolve hook matched `Object.prototype` keys.
- Round 2 had 3 findings, all fixed:
  - Important: a path import on a line with an earlier statement got past the import test.
  - Two Nits: `plan.md` had stale test counts and did not list the new files. Claude amended `plan.md`.
- Round 3 had 1 Nit, fixed: a step number in `plan.md` was stale.
- Round 4 had no findings. `deliver --check` exits 0.

## Decisions taken during delivery

- The implement stage could not add `lefthook.yml` or run `lefthook install`, because the auto-mode classifier denied it. Etienne chose to have the coordinator add it, and the coordinator did.
- The changelog section is dated 2026-12-16, the day `deliver` opens the pull request.

## Limitations

- The mod runs only where a layout places it (`place: none`). After the dotfiles change, no layout places it until the run-on-active-layout change ships.
- The import test misses an import that follows a block comment on the same line. `herdr-app check` in pre-push catches that case, but CI does not run `herdr-app check`.
- The `GoldenRatio` view glue (`init`, `render`, `readDocument`) has no node test. The Ruby test had none either.
- README, licences, preview, RECIPE.md and Dependabot are out of scope. The CI actions are pinned by SHA, and they need Dependabot later.

# Changelog

All notable changes to this project are in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [semantic versioning](https://semver.org/).

A release is a signed tag `X.Y.Z` and a GitHub Release that holds its section below.

## 0.1.0 - 2026-12-15

### Added

- The `golden-ratio` mod in `mods/golden-ratio/`, moved from the dotfiles repository. After the focus settles on a pane, it resizes the tab so the focused pane gets the golden ratio of each axis it shares with siblings.
- Node tests (`npm test`), ported from the Ruby tests, so a contributor needs no Ruby.
- ESLint (`npm run lint`) and a CI workflow that runs lint and test on every pull request and on `main`.

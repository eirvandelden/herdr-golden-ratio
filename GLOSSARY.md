# Glossary

- **Applied state** — the focus key plus the tab's zoom state of the last settle run that submitted; the same state again submits nothing.
- **Axis** — a `row` or `column` container of a tab tree; a `stack` is no axis.
- **Drift** — the focused tab is missing from the document, or its leaf set differs from the live panes.
- **Focus path** — the containers from the tab root down to the focused pane.
- **Golden ratio** — the `ratio` setting, default 0.618: the share of an axis that the focused branch gets, split as ratio^(1/n) over the n containers of that axis type on the focus path.
- **Host module** — a module herdr-app gives a mod at run time (`herdr`, `gpui-kit`); node cannot resolve it.
- **Module stub** — a test file the resolve hook maps a host module to; every export throws when called.
- **Settle run** — the debounced callback that reads the document and submits the steps for the focus it was scheduled for.
- **Step** — `{id, weight}`, one `layout.resize` command.

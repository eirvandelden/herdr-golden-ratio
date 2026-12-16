import { test } from "node:test";
import assert from "node:assert/strict";
import { drifted, plan, planFor } from "../mods/golden-ratio/main.js";
import { assertSteps, block, column, document, focusOn, options, paneInfos, row, stack } from "./helpers.js";

const nodes = (tree) => [tree, ...(tree.children || []).flatMap(nodes)];

const apply = (tree, steps) => {
  for (const step of steps) nodes(tree).find((node) => node.id === step.id).size = { weight: step.weight };
};

const planForTree = (tree, pane, opts = options()) => plan(tree, pane, opts);

test("plan ignores a pane that is not in the tree", () => {
  assert.deepEqual(planForTree(row("r", block("a"), block("b")), "ghost"), []);
});

test("single pane gets no step", () => {
  assert.deepEqual(planForTree(block("a"), "a"), []);
  assert.deepEqual(planForTree(row("r", block("a")), "a"), []);
});

test("zoomed tab gets no step", () => {
  const doc = document(row("r", block("a"), block("b")));
  const steps = planFor(doc, focusOn("a"), paneInfos(["a", "b"], { zoomed: true }), options());
  assert.deepEqual(steps, []);
});

test("plan skips a container whose siblings have no weight", () => {
  const tree = row("r", block("a"), block("b", { weight: 0 }), block("c", { weight: 0 }));
  assert.deepEqual(planForTree(tree, "a"), []);
});

test("pane within min delta gets no step", () => {
  const tree = row("r", block("a", { weight: 0.62 }), block("b", { weight: 0.38 }));
  assert.deepEqual(planForTree(tree, "a"), []);
});

test("side-by-side pair gives the focused pane the golden ratio", () => {
  assertSteps({ a: 0.618, b: 0.382 }, planForTree(row("r", block("a"), block("b")), "a"));
});

test("stacked pair gives the focused pane the golden ratio", () => {
  assertSteps({ b: 0.618, a: 0.382 }, planForTree(column("c", block("a"), block("b")), "b"));
});

test("nested layout balances every shared axis", () => {
  const tree = column("c", row("r", block("a"), block("b")), block("d"));
  assertSteps({ r: 0.618, d: 0.382, a: 0.618, b: 0.382 }, planForTree(tree, "a"));
});

test("repeated axis nesting multiplies to the golden ratio", () => {
  const tree = row("outer", row("inner", block("a"), block("b")), block("d"));
  const share = Math.sqrt(0.618);
  assertSteps({ inner: share, d: 1 - share, a: share, b: 1 - share }, planForTree(tree, "a"));
});

test("plan keeps the relative weights of three siblings", () => {
  const tree = row("r", block("a"), block("b", { weight: 2 }), block("c"));
  assertSteps({ a: 0.618, b: (0.382 * 2) / 3, c: 0.382 / 3 }, planForTree(tree, "a"));
});

test("px sibling is never in a step", () => {
  const tree = row("r", block("a"), block("p", { px: 200 }), block("b"));
  assertSteps({ a: 0.618, b: 0.382 }, planForTree(tree, "a"));
});

test("plan returns only ids in the tree", () => {
  const tree = column("c", row("r", block("a"), block("b")), block("d"));
  const ids = nodes(tree).map((node) => node.id);
  const steps = planForTree(tree, "a");
  assert.ok(steps.length > 0);
  for (const step of steps) assert.ok(ids.includes(step.id), step.id);
});

test("plan is idempotent", () => {
  const tree = column("c", row("r", block("a"), block("b", { weight: 3 })), block("d"));
  apply(tree, plan(tree, "a", options()));
  assert.deepEqual(plan(tree, "a", options()), []);
});

test("drifted tab gets no step", () => {
  const doc = document(row("r", block("a"), block("b")));
  const steps = planFor(doc, focusOn("a"), paneInfos(["a", "b", "c"]), options());
  assert.deepEqual(steps, []);
});

test("plan for skips a pane of another tab", () => {
  const doc = {
    spaces: [
      {
        id: "s1",
        tabs: [
          { id: "t1", root: row("r1", block("a"), block("b")) },
          { id: "t2", root: row("r2", block("c"), block("d")) },
        ],
      },
    ],
  };
  const panes = paneInfos(["c", "d"], { tab: "t2" });
  assertSteps({ c: 0.618, d: 0.382 }, planFor(doc, focusOn("c", { tab: "t2" }), panes, options()));
  assert.deepEqual(planFor(doc, focusOn("c", { tab: "t1" }), panes, options()), []);
});

test("plan for skips a pane of a space with a machine", () => {
  const tree = row("r", block("a"), block("b"));
  const panes = paneInfos(["a", "b"]);
  assertSteps({ a: 0.618, b: 0.382 }, planFor(document(tree), focusOn("a"), panes, options()));
  assert.deepEqual(planFor(document(tree, { machine: "laptop" }), focusOn("a"), panes, options()), []);
});

test("plan ignores a stack container", () => {
  assert.deepEqual(planForTree(stack("s", block("a"), block("b")), "a"), []);
  const tree = row("r", stack("s", block("a"), block("b")), block("d"));
  assertSteps({ s: 0.618, d: 0.382 }, planForTree(tree, "a"));
});

test("plan for reports a tab missing from the document as drift", () => {
  const tree = row("r", block("a"), block("b"));
  const focus = focusOn("a", { tab: "t2" });
  const panes = paneInfos(["a", "b"], { tab: "t2" });
  assert.equal(drifted(document(tree, { tab: "t1" }), focus, panes), true, "missing tab");
  assert.equal(drifted({ spaces: [] }, focus, panes), true, "missing space");
  assert.equal(drifted(document(tree, { tab: "t2" }), focus, panes), false, "tab present");
  assert.equal(drifted(document(tree, { tab: "t2", machine: "laptop" }), focus, panes), false, "machine");
});

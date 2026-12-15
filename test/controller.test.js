import { test } from "node:test";
import assert from "node:assert/strict";
import { Controller } from "../mods/golden-ratio/main.js";
import { block, column, document, focusOn, paneInfos, row } from "./helpers.js";

const flush = () => new Promise((resolve) => setImmediate(resolve));

function harness({ focus, panes, documents, settings }) {
  const state = { focus, runs: [], timers: [], reads: 0, afters: [] };
  const host = {
    focused: () => state.focus,
    panes: () => panes,
    readDocument: async () => {
      const index = Math.min(state.reads, documents.length - 1);
      state.reads += 1;
      return documents[index];
    },
    run: (command, args) => {
      state.runs.push({ command, args });
      return null;
    },
    after: (ms, callback) => {
      state.afters.push(ms);
      state.timers.push(callback);
    },
  };
  const clock = {
    async fire() {
      const due = state.timers.splice(0);
      for (const callback of due) callback();
      await flush();
    },
  };
  return { state, host, clock, controller: new Controller(host, settings) };
}

function pairInput(overrides = {}) {
  const tree = row("r", block("a"), block("b"));
  return { focus: focusOn("a"), panes: paneInfos(["a", "b"]), documents: [document(tree)], settings: {}, ...overrides };
}

const weightsOf = (runs) => Object.fromEntries(runs.map((run) => [run.args.id, run.args.weight]));

const assertClose = (expected, actual) => assert.ok(Math.abs(expected - actual) <= 0.001, `${actual} is not ${expected}`);

test("on focus ignores an unchanged focus", () => {
  const h = harness(pairInput());
  h.controller.onFocus();
  h.controller.onFocus();
  assert.equal(h.state.timers.length, 1);
});

test("on focus skips the last applied pair", async () => {
  const input = pairInput();
  const h = harness(input);
  h.controller.onFocus();
  await h.clock.fire();
  const applied = h.state.runs.length;
  h.state.focus = focusOn("b");
  h.controller.onFocus();
  h.state.focus = input.focus;
  h.controller.onFocus();
  await h.clock.fire();
  assert.equal(applied, 2);
  assert.equal(h.state.runs.length, 2);
});

test("on focus swallows a throwing host", async () => {
  const h = harness(pairInput());
  let thrown = false;
  h.host.focused = () => {
    throw new Error("focused broke");
  };
  try {
    h.controller.onFocus();
  } catch {
    thrown = true;
  }
  const g = harness(pairInput());
  g.host.run = () => {
    throw new Error("run broke");
  };
  try {
    g.controller.onFocus();
    await g.clock.fire();
  } catch {
    thrown = true;
  }
  assert.equal(thrown, false);
});

test("rapid focus changes submit one batch for the last pane", async () => {
  const input = pairInput();
  const h = harness(input);
  h.controller.onFocus();
  h.state.focus = focusOn("b");
  h.controller.onFocus();
  h.state.focus = input.focus;
  h.controller.onFocus();
  const before = h.state.runs.length;
  await h.clock.fire();
  assert.equal(before, 0);
  assert.deepEqual(h.state.runs.map((run) => run.args.id).sort(), ["a", "b"]);
  assertClose(0.618, weightsOf(h.state.runs).a);
});

test("settings change ratio, debounce and min delta", async () => {
  const h = harness(pairInput({ settings: { ratio: 0.7, debounce_ms: 300, min_delta: 0.1 } }));
  h.controller.onFocus();
  await h.clock.fire();
  assert.deepEqual(h.state.afters, [300]);
  const weights = weightsOf(h.state.runs);
  assertClose(0.7, weights.a);
  assertClose(0.3, weights.b);
});

test("invalid settings fall back to defaults", async () => {
  const h = harness(pairInput({ settings: { ratio: 2, debounce_ms: -5, min_delta: "wide" } }));
  h.controller.onFocus();
  await h.clock.fire();
  assert.deepEqual(h.state.afters, [120]);
  assertClose(0.618, weightsOf(h.state.runs).a);
});

test("focus change during the document read submits nothing", async () => {
  const input = pairInput();
  const h = harness(input);
  let release;
  h.host.readDocument = () =>
    new Promise((resolve) => {
      release = () => resolve(input.documents[0]);
    });
  h.controller.onFocus();
  await h.clock.fire();
  h.state.focus = focusOn("b");
  h.controller.onFocus();
  release();
  await flush();
  assert.deepEqual(h.state.runs, []);
});

test("failed read retries once then stays quiet", async () => {
  const h = harness(pairInput({ documents: [null, null, null] }));
  h.controller.onFocus();
  await h.clock.fire();
  const retryScheduled = h.state.timers.length;
  await h.clock.fire();
  await h.clock.fire();
  assert.equal(retryScheduled, 1);
  assert.equal(h.state.reads, 2);
  assert.equal(h.state.runs.length, 0);
  assert.equal(h.state.timers.length, 0);
});

test("document that lags a split is retried", async () => {
  const lagging = document(row("r", block("a")));
  const current = document(row("r", block("a"), block("b")));
  const h = harness(pairInput({ documents: [lagging, current] }));
  h.controller.onFocus();
  await h.clock.fire();
  const afterFirst = h.state.runs.length;
  await h.clock.fire();
  assert.equal(afterFirst, 0);
  assert.equal(h.state.runs.length, 2);
});

test("focus change emits layout resize commands from the document", async () => {
  const tree = column("c", row("r", block("a"), block("b")), block("d"));
  const h = harness(pairInput({ documents: [document(tree)], panes: paneInfos(["a", "b", "d"]) }));
  h.controller.onFocus();
  await h.clock.fire();
  assert.ok(h.state.runs.every((run) => run.command === "layout.resize"));
  const weights = weightsOf(h.state.runs);
  assert.deepEqual(Object.keys(weights).sort(), ["a", "b", "d", "r"]);
  assertClose(0.618, weights.a);
  assertClose(0.618, weights.r);
});

test("document missing the fresh tab is retried then applied", async () => {
  const stale = document(row("r", block("x"), block("y")), { tab: "t0" });
  const current = document(row("r", block("a"), block("b")));
  const h = harness(pairInput({ documents: [stale, current] }));
  h.controller.onFocus();
  await h.clock.fire();
  assert.deepEqual({ runs: h.state.runs.length, retry: h.state.timers.length }, { runs: 0, retry: 1 });
  await h.clock.fire();
  assert.equal(h.state.runs.length, 2);
  assert.equal(h.state.timers.length, 0);
});

test("machine space is never retried", async () => {
  const tree = row("r", block("a"), block("b"));
  const h = harness(pairInput({ documents: [document(tree, { machine: "laptop" })] }));
  h.controller.onFocus();
  await h.clock.fire();
  const retry = h.state.timers.length;
  await h.clock.fire();
  assert.deepEqual({ retry, reads: h.state.reads, runs: h.state.runs.length }, { retry: 0, reads: 1, runs: 0 });
});

test("unzooming the same pane rebalances", async () => {
  const input = pairInput();
  const zoomed = paneInfos(["a", "b"], { zoomed: true });
  const h = harness(input);
  h.host.panes = () => zoomed;
  h.controller.onFocus();
  await h.clock.fire();
  const whileZoomed = h.state.runs.length;
  h.host.panes = () => input.panes;
  h.controller.onFocus();
  await h.clock.fire();
  assert.equal(whileZoomed, 0);
  assert.equal(h.state.runs.length, 2);
});

test("a no-op pass still marks the pair applied", async () => {
  const tree = row("r", block("a", { weight: 0.618 }), block("b", { weight: 0.382 }));
  const input = pairInput({ documents: [document(tree)] });
  const h = harness(input);
  h.controller.onFocus();
  await h.clock.fire();
  h.state.focus = focusOn("b");
  h.controller.onFocus();
  h.state.timers.length = 0;
  h.state.focus = input.focus;
  h.controller.onFocus();
  assert.deepEqual({ timers: h.state.timers.length, runs: h.state.runs.length }, { timers: 0, runs: 0 });
});

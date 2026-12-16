import assert from "node:assert/strict";

// Tab tree builders. A sized variant takes `{ size }` as its last argument.
const withSize = (node, size) => (size ? { ...node, size } : node);

const splitSize = (args) => {
  const last = args.at(-1);
  const sized = last && !last.type && "size" in last;
  return [sized ? args.slice(0, -1) : args, sized ? last.size : undefined];
};

//: (String, ?Size) -> Node
export const block = (id, size) => withSize({ type: "block", id }, size);

//: (String, *Node | { size: Size }) -> Node
export function row(id, ...args) {
  const [children, size] = splitSize(args);
  return withSize({ type: "row", id, children }, size);
}

//: (String, *Node | { size: Size }) -> Node
export function column(id, ...args) {
  const [children, size] = splitSize(args);
  return withSize({ type: "column", id, children }, size);
}

//: (String, *Node) -> Node
export const stack = (id, ...children) => ({ type: "stack", id, children });

//: (Node, ?{ machine: String?, tab: String }) -> Document
export function document(root, { machine, tab = "t1" } = {}) {
  const space = { id: "s1", tabs: [{ id: tab, root }] };
  if (machine) space.machine = machine;
  return { spaces: [space] };
}

//: (Array[String], ?{ tab: String, zoomed: bool, focused: String }) -> Array[PaneInfo]
export function paneInfos(ids, { tab = "t1", zoomed = false, focused = ids[0] } = {}) {
  return ids.map((id) => ({ pane: id, tab, zoomed, focused: id === focused }));
}

//: (String, ?{ tab: String }) -> Focus
export const focusOn = (pane, { tab = "t1" } = {}) => ({ space: "s1", tab, pane });

//: () -> { ratio: Float, minDelta: Float }
export const options = () => ({ ratio: 0.618, minDelta: 0.02 });

//: (Hash[String, Float], Array[Step]) -> void
export function assertSteps(expected, actual) {
  assert.deepEqual(Object.keys(expected).sort(), actual.map((step) => step.id).sort());
  for (const step of actual) {
    assert.ok(Math.abs(expected[step.id] - step.weight) <= 0.001, `${step.id}: ${step.weight} is not ${expected[step.id]}`);
  }
}

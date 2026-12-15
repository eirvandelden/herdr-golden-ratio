import { test } from "node:test";
import assert from "node:assert/strict";
import * as herdr from "./stubs/herdr.js";
import * as gpuiKit from "./stubs/gpui-kit.js";

const message = (module, name) => `host module ${module}.${name} called in a node test`;

test("every host stub export throws", () => {
  assert.deepEqual(Object.keys(herdr).sort(), ["exec", "focused", "panes", "props", "run"]);
  assert.deepEqual(Object.keys(gpuiKit).sort(), ["View", "div"]);
  for (const name of Object.keys(herdr)) assert.throws(() => herdr[name](), { message: message("herdr", name) });
  assert.throws(() => gpuiKit.div(), { message: message("gpui-kit", "div") });
  assert.throws(() => new gpuiKit.View(), { message: message("gpui-kit", "View") });
});

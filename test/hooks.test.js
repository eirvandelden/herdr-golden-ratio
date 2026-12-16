import { test } from "node:test";
import assert from "node:assert/strict";
import { resolve } from "./hooks.js";

const next = (specifier) => ({ url: `next:${specifier}` });

test("resolve maps a host module to its stub", () => {
  assert.match(resolve("herdr", {}, next).url, /\/test\/stubs\/herdr\.js$/);
});

test("resolve passes an Object.prototype key on to the next resolver", () => {
  assert.deepEqual(resolve("constructor", {}, next), { url: "next:constructor" });
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { importSpecifiers } from "./imports.js";

const HOST = ["herdr", "gpui-kit"];

test("main.js imports only herdr and gpui-kit", () => {
  const source = readFileSync(new URL("../mods/golden-ratio/main.js", import.meta.url), "utf8");
  const specifiers = importSpecifiers(source);
  assert.equal(specifiers.length, 2);
  for (const spec of specifiers) assert.ok(HOST.includes(spec), `path or foreign import: ${spec}`);
});

test("import specifiers include a bare side-effect import", () => {
  assert.deepEqual(importSpecifiers('import "./x.js";\nimport { run } from "herdr";\n').sort(), ["./x.js", "herdr"]);
});

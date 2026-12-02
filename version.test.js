import { test } from "node:test";
import assert from "node:assert/strict";
import { withVersion, withCompareLinks, notesFor } from "./scripts/version.mjs";

test("withVersion changes only the manifest's version", () => {
  const before = '{\n  "manifest_version": 3,\n  "version": "0.4.0",\n  "key": "abc"\n}\n';
  assert.equal(withVersion(before, "0.5.0"), before.replace("0.4.0", "0.5.0"));
});

test("withCompareLinks links each version to the one before it", () => {
  const md = "# tablature\n\n## 0.5.0\n\n### Minor Changes\n\n- new\n\n## 0.4.0\n\nold\n";
  const out = withCompareLinks(md, "https://x");
  assert.match(out, /## 0\.5\.0\n\n\[Compare with v0\.4\.0\]\(https:\/\/x\/compare\/v0\.4\.0\.\.\.v0\.5\.0\)\n\n### Minor/);
  assert.ok(!/## 0\.4\.0\n\n\[Compare/.test(out), "the oldest version gets no link");
});

test("withCompareLinks is idempotent", () => {
  const once = withCompareLinks("## 0.5.0\n\n- a\n\n## 0.4.0\n\n- b\n", "https://x");
  assert.equal(withCompareLinks(once, "https://x"), once);
});

test("notesFor returns one version's section", () => {
  const md = "# t\n\n## 0.5.0\n\n- a\n- b\n\n## 0.4.0\n\n- c\n";
  assert.equal(notesFor(md, "0.5.0"), "- a\n- b");
  assert.equal(notesFor(md, "0.4.0"), "- c");
  assert.equal(notesFor(md, "0.9.9"), "");
});

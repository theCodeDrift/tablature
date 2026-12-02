// Release bookkeeping around changesets.
//
//   node scripts/version.mjs sync            # after `changeset version` (npm run bump)
//   node scripts/version.mjs notes <version> # that version's CHANGELOG section
//
// `sync` copies the version changesets wrote to package.json into
// manifest.json, since Chrome reads the manifest, and puts a compare link
// (vPREV...vNEXT) under each CHANGELOG heading. The newest link is dead until
// the release workflow creates the tag, minutes after the Version Packages pull
// request merges. Ported from taskless/cli's changelog-compare-links.ts.
//
// `notes` prints the body for the GitHub release.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPO = "https://github.com/theCodeDrift/tablature";
const HEADING = /^## (\d+\.\d+\.\d+)\s*$/;
const COMPARE_LINK = /^\[Compare with v\d+\.\d+\.\d+\]\(/;

// Rewrites only the manifest's top-level "version" value, keeping its formatting.
export function withVersion(manifestText, version) {
  const out = manifestText.replace(/^(  "version": )"[^"]*"/m, `$1"${version}"`);
  if (JSON.parse(out).version !== version) throw new Error("couldn't find the manifest's version line");
  return out;
}

// Inserts a compare link under every heading that has an older one below it.
// Idempotent: a heading that already has a link is left alone.
export function withCompareLinks(markdown, repo = REPO) {
  const lines = markdown.split("\n");
  const headings = [];
  lines.forEach((line, index) => {
    const m = HEADING.exec(line);
    if (m) headings.push({ index, version: m[1] });
  });
  for (let i = headings.length - 2; i >= 0; i--) {
    const cur = headings[i];
    const prev = headings[i + 1];
    let cursor = cur.index + 1;
    while (cursor < lines.length && lines[cursor].trim() === "") cursor++;
    if (COMPARE_LINK.test(lines[cursor] || "")) continue;
    lines.splice(cur.index + 1, 0, "", `[Compare with v${prev.version}](${repo}/compare/v${prev.version}...v${cur.version})`);
  }
  return lines.join("\n");
}

// The text under `## <version>`, up to the next version heading.
export function notesFor(markdown, version) {
  const lines = markdown.split("\n");
  const start = lines.findIndex((l) => HEADING.exec(l)?.[1] === version);
  if (start < 0) return "";
  let end = lines.findIndex((l, i) => i > start && HEADING.test(l));
  if (end < 0) end = lines.length;
  return lines.slice(start + 1, end).join("\n").trim();
}

function main([cmd, version]) {
  const changelog = path.join(root, "CHANGELOG.md");
  if (cmd === "sync") {
    const { version: v } = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
    const manifest = path.join(root, "manifest.json");
    fs.writeFileSync(manifest, withVersion(fs.readFileSync(manifest, "utf8"), v));
    fs.writeFileSync(changelog, withCompareLinks(fs.readFileSync(changelog, "utf8")));
    console.log(`manifest.json and CHANGELOG.md at ${v}`);
  } else if (cmd === "notes" && version) {
    const notes = notesFor(fs.readFileSync(changelog, "utf8"), version);
    if (!notes) throw new Error(`CHANGELOG.md has no section for ${version}`);
    console.log(notes);
  } else {
    throw new Error("usage: version.mjs sync | notes <version>");
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}

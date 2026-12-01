// Uploads the store zip to the Chrome Web Store and submits it for review,
// through the Chrome Web Store API v2. Run by .github/workflows/release.yml; it
// is a release tool and never ships in the extension.
//
//   node scripts/cws-publish.mjs status            # print the item's status
//   node scripts/cws-publish.mjs publish <zip> <version>
//
// Needs CWS_PUBLISHER_ID, CWS_ITEM_ID and CWS_ACCESS_TOKEN (an OAuth token with
// the https://www.googleapis.com/auth/chromewebstore scope; in CI it comes from
// Workload Identity Federation, so no key is stored anywhere).
//
// Idempotent: before uploading it asks the store whether this version is
// already published or in review, and does nothing if so. A re-run of the
// workflow, or two runs racing, therefore can't submit the same version twice.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// DEFAULT_PUBLISH: live as soon as Google approves it. STAGED_PUBLISH: approved
// versions wait on the dashboard until someone presses Publish.
export const PUBLISH_TYPE = "DEFAULT_PUBLISH";

const API = "https://chromewebstore.googleapis.com";

// Decides what to do with `version`, given a fetchStatus response.
// Returns { action: "skip" | "upload" | "fail", reason }.
export function decide(status, version) {
  if (status.takenDown) return { action: "fail", reason: "the item has been taken down; see the developer dashboard" };
  const has = (rev) => (rev?.distributionChannels || []).some((c) => c.crxVersion === version);
  const pub = status.publishedItemRevisionStatus;
  if (has(pub)) return { action: "skip", reason: `${version} is already ${pub.state}` };
  const sub = status.submittedItemRevisionStatus;
  if (has(sub) && !["REJECTED", "CANCELLED"].includes(sub.state)) {
    return { action: "skip", reason: `${version} is already submitted (${sub.state})` };
  }
  return { action: "upload", reason: `${version} is not in the store yet` };
}

async function call(method, url, { token, body, type } = {}) {
  const res = await fetch(url, {
    method,
    headers: { authorization: `Bearer ${token}`, ...(type ? { "content-type": type } : {}) },
    body,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${new URL(url).pathname} -> ${res.status}\n${text}`);
  return text ? JSON.parse(text) : {};
}

async function main([cmd, zip, version]) {
  const { CWS_PUBLISHER_ID: pub, CWS_ITEM_ID: item, CWS_ACCESS_TOKEN: token } = process.env;
  if (!pub || !item || !token) throw new Error("set CWS_PUBLISHER_ID, CWS_ITEM_ID and CWS_ACCESS_TOKEN");
  const name = `publishers/${pub}/items/${item}`;
  const status = () => call("GET", `${API}/v2/${name}:fetchStatus`, { token });

  if (cmd === "status") return console.log(JSON.stringify(await status(), null, 2));
  if (cmd !== "publish" || !zip || !version) throw new Error("usage: cws-publish.mjs status | publish <zip> <version>");

  const d = decide(await status(), version);
  console.log(d.reason);
  if (d.action === "fail") throw new Error(d.reason);
  if (d.action === "skip") return;

  console.log(`Uploading ${path.basename(zip)}`);
  let up = await call("POST", `${API}/upload/v2/${name}:upload?uploadType=media`, {
    token, body: fs.readFileSync(zip), type: "application/zip",
  });
  for (let i = 0; /IN_PROGRESS/.test(up.uploadState); i++) {
    if (i >= 60) throw new Error("upload still processing after 5 minutes");
    await new Promise((r) => setTimeout(r, 5000));
    const s = await status();
    up = { ...up, uploadState: s.lastAsyncUploadState, crxVersion: up.crxVersion || version };
  }
  if (up.uploadState !== "SUCCEEDED") throw new Error(`upload ${up.uploadState}: ${JSON.stringify(up)}`);
  if (up.crxVersion && up.crxVersion !== version) {
    throw new Error(`the store read version ${up.crxVersion} from the zip, expected ${version}`);
  }

  console.log(`Submitting ${version} for review (${PUBLISH_TYPE})`);
  const res = await call("POST", `${API}/v2/${name}:publish`, {
    token, type: "application/json", body: JSON.stringify({ publishType: PUBLISH_TYPE }),
  });
  for (const w of res.warningInfo?.warnings || []) console.log(`::warning::${w.reason}: ${w.description}`);
  console.log(`Submitted: ${res.state}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { decide } from "./scripts/cws-publish.mjs";

const rev = (state, crxVersion) => ({ state, distributionChannels: [{ crxVersion, deployPercentage: 100 }] });

test("uploads a version the store has never seen", () => {
  assert.equal(decide({ publishedItemRevisionStatus: rev("PUBLISHED", "0.4.0") }, "0.5.0").action, "upload");
});

test("skips a version that is already published", () => {
  assert.equal(decide({ publishedItemRevisionStatus: rev("PUBLISHED", "0.5.0") }, "0.5.0").action, "skip");
});

test("skips a version that is in review or staged", () => {
  for (const state of ["PENDING_REVIEW", "STAGED"]) {
    const status = { publishedItemRevisionStatus: rev("PUBLISHED", "0.4.0"), submittedItemRevisionStatus: rev(state, "0.5.0") };
    assert.equal(decide(status, "0.5.0").action, "skip", state);
  }
});

test("submits again after a rejection or cancellation", () => {
  for (const state of ["REJECTED", "CANCELLED"]) {
    assert.equal(decide({ submittedItemRevisionStatus: rev(state, "0.5.0") }, "0.5.0").action, "upload", state);
  }
});

test("refuses to touch an item that was taken down", () => {
  assert.equal(decide({ takenDown: true }, "0.5.0").action, "fail");
});

test("an empty status means nothing is published yet", () => {
  assert.equal(decide({}, "0.5.0").action, "upload");
});

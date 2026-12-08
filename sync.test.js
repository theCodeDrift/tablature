import { test } from "node:test";
import assert from "node:assert/strict";
import { HEARTBEAT_MS, groupPrefix, machineKey, planPresence, readMachines } from "./sync.js";

const DAY = 86400000;

test("planPresence: writes the record when missing, renamed or due, and clears old snapshots", () => {
  const stored = {
    [machineKey("m1")]: { name: "Laptop", at: 100 },
    [`${groupPrefix("m1")}dev`]: { title: "dev", tabs: [] },
    [`${groupPrefix("m2")}dev`]: { title: "dev", tabs: [] }, // another machine's: never touched
  };
  const r = planPresence("m1", "Laptop", stored, 200);
  assert.equal(r.set, null);
  assert.deepEqual(r.remove, [`${groupPrefix("m1")}dev`]);

  assert.deepEqual(planPresence("m1", "Laptop", stored, 100 + HEARTBEAT_MS).set, { [machineKey("m1")]: { name: "Laptop", at: 100 + HEARTBEAT_MS } });
  assert.deepEqual(planPresence("m1", "Work", stored, 200).set, { [machineKey("m1")]: { name: "Work", at: 200 } });
  assert.deepEqual(planPresence("m3", "New", {}, 5), { set: { [machineKey("m3")]: { name: "New", at: 5 } }, remove: [] });
});

test("readMachines: lists machines most recently seen first, marks long-gone machines and old snapshots stale", () => {
  const now = 100 * DAY;
  const all = {
    rules: [],
    [machineKey("lap")]: { name: "Laptop", at: now - DAY },
    [machineKey("me")]: { name: "Here", at: now - 2 * DAY },
    [`${groupPrefix("lap")}a`]: { title: "a", tabs: [] }, // an older version's, still running: kept
    [machineKey("gone")]: { name: "Old", at: now - 40 * DAY },
    [`${groupPrefix("gone")}x`]: { title: "x", tabs: [] },
    [`${groupPrefix("orphan")}y`]: { title: "y", tabs: [] },
    [`${groupPrefix("me")}z`]: { title: "z", tabs: [] }, // mine: planPresence removes it
  };
  const { machines, stale } = readMachines(all, "me", now);
  assert.deepEqual(machines, [
    { id: "lap", name: "Laptop", at: now - DAY },
    { id: "me", name: "Here", at: now - 2 * DAY },
  ]);
  assert.deepEqual(stale.sort(), [`${groupPrefix("gone")}x`, machineKey("gone"), `${groupPrefix("orphan")}y`].sort());
});

test("readMachines: this machine is listed even when its record is old", () => {
  const { machines, stale } = readMachines({ [machineKey("me")]: { name: "Here", at: 0 } }, "me", 100 * DAY);
  assert.deepEqual(machines.map((m) => m.id), ["me"]);
  assert.deepEqual(stale, []);
});

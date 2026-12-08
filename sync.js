// Pure logic for listing the machines that share these settings through
// chrome.storage.sync. No chrome.* calls, so it can be tested in Node.
//
// Groups and rules sync to every machine signed into the Chrome profile. Each
// machine also writes one record of its own, so the others can list it:
//   m:<machineId>   { name, at }   at = when this machine was last seen
// Versions before 0.5 also wrote g:<machineId>:<group> snapshots of each
// group's tabs. Nothing reads them now; they are removed as machines update
// or go stale.

export const STALE_DAYS = 30;
export const HEARTBEAT_MS = 3600000; // refresh "last seen" at most hourly

export const machineKey = (id) => `m:${id}`;
export const groupPrefix = (id) => `g:${id}:`;

// What this machine should write to sync storage, given what is there now.
// Returns the record to set (null when it is current) and the keys to remove:
// this machine's old group snapshots.
export function planPresence(machineId, name, stored, now, heartbeatMs = HEARTBEAT_MS) {
  const key = machineKey(machineId);
  const meta = stored[key];
  const remove = Object.keys(stored).filter((k) => k.startsWith(groupPrefix(machineId)));
  const due = !meta || meta.name !== name || !(now - meta.at < heartbeatMs);
  return { set: due ? { [key]: { name, at: now } } : null, remove };
}

// Reads every machine out of a full sync-storage dump.
// Returns { machines: [{ id, name, at }] (most recently seen first),
//           stale: [keys of machines unseen for STALE_DAYS, and their old or
//                   orphaned group snapshots] }
export function readMachines(all, myId, now) {
  const machines = new Map();
  for (const [k, v] of Object.entries(all)) {
    if (k.startsWith("m:")) {
      const id = k.slice(2);
      machines.set(id, { id, name: v?.name || id, at: v?.at ?? 0 });
    }
  }
  const cutoff = now - STALE_DAYS * 86400000;
  const gone = new Set([...machines.values()].filter((m) => m.id !== myId && m.at < cutoff).map((m) => m.id));
  const stale = [...gone].map(machineKey);
  for (const k of Object.keys(all)) {
    if (!k.startsWith("g:")) continue;
    const id = k.slice(2, k.indexOf(":", 2));
    if (id !== myId && (gone.has(id) || !machines.has(id))) stale.push(k);
  }
  const out = [...machines.values()].filter((m) => !gone.has(m.id)).sort((a, b) => b.at - a.at);
  return { machines: out, stale };
}

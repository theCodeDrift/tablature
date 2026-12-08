import { readMachines } from "./sync.js";

const COLOR_HEX = {
  grey: "#5f6368", blue: "#1a73e8", red: "#d93025", yellow: "#f9ab00", green: "#188038",
  pink: "#d01884", purple: "#a142f4", cyan: "#007b83", orange: "#fa903e",
};

const $ = (id) => document.getElementById(id);

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") node.className = v;
    else if (k === "style" || k === "dataset") Object.assign(node[k], v);
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node[k] = v;
  }
  for (const c of children.flat()) if (c != null) node.append(c);
  return node;
}

function ago(ms) {
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
}

// Renders are numbered so a slow one can't overwrite a newer one, and a render
// that would draw the same thing leaves the page alone.
let renderSeq = 0;
let drawn = "";
async function render() {
  const seq = ++renderSeq;
  const [{ machineId, machineName, shareTabs = true }, all] = await Promise.all([
    chrome.storage.local.get(["machineId", "machineName", "shareTabs"]),
    chrome.storage.sync.get(null),
  ]);
  if (seq !== renderSeq) return;
  const key = JSON.stringify([machineId, machineName, shareTabs, Object.entries(all).filter(([k]) => k.startsWith("m:"))]);
  if (key === drawn) return;
  drawn = key;
  const { machines } = readMachines(all, machineId, Date.now());
  const others = machines.filter((m) => m.id !== machineId);
  const me = machines.find((m) => m.id === machineId);

  const row = (name, note, here) =>
    el("li", { class: here ? "here" : "" }, el("span", { class: "name", textContent: name }), el("span", { class: "muted", textContent: note }));
  const list = el(
    "ul",
    { class: "machine-list" },
    row(me?.name ?? machineName ?? "This machine", shareTabs ? "this machine" : "this machine, hidden from others", true),
    others.map((m) => row(m.name, `seen ${ago(m.at)}`)),
  );
  const parts = [el("h2", { textContent: "Machines with these groups and rules" }), list];
  if (!others.length) {
    parts.push(
      el("p", {
        class: "empty",
        textContent:
          "No other machines yet. Install Tablature on another computer signed into the same Chrome profile with sync on, and it gets the same groups and rules.",
      }),
    );
  }
  $("machines").replaceChildren(...parts);
}

// The tab you're looking at, when its group is open in another window: offer
// to send it there. (?tab= picks another tab, for tests.)
async function showHome() {
  const param = Number(new URLSearchParams(location.search).get("tab"));
  const tabId = param || (await chrome.tabs.query({ active: true, currentWindow: true }))[0]?.id;
  const home = tabId ? await chrome.runtime.sendMessage({ type: "home", tabId }) : null;
  const box = $("home");
  box.hidden = !home;
  if (!home) return box.replaceChildren();
  const button = el("button", {
    class: "open",
    textContent: `Return to ${home.title}`,
    title: `Move this tab into its "${home.title}" group in the other window`,
    onclick: async () => {
      button.disabled = true;
      const res = await chrome.runtime.sendMessage({ type: "returnHome", tabId });
      if (res?.ok) return window.close();
      button.disabled = false;
      button.textContent = "Failed";
      button.title = res?.error ?? "";
    },
  });
  box.replaceChildren(
    el("span", { class: "dot", style: { background: COLOR_HEX[home.color] ?? COLOR_HEX.grey } }),
    el("span", { class: "home-text", textContent: `This tab's group, ${home.title}, is open in another window.` }),
    button,
  );
}

showHome();

$("sweep").addEventListener("click", async () => {
  await chrome.runtime.sendMessage({ type: "sweep" });
  window.close();
});
$("settings").addEventListener("click", () => chrome.runtime.openOptionsPage());

render();

// Another machine checking in (or a rename) redraws the open popup.
let redraw;
chrome.storage.onChanged.addListener(() => {
  clearTimeout(redraw);
  redraw = setTimeout(render, 150);
});

# Tablature

Tablature is a Chrome extension that puts tabs into groups by URL rule and treats a group's name as its identity: there is one "social" group, never seven.

## What it does

- **Groups and rules.** The settings page has two lists. *Tab groups* holds each group's name and color, in the order they sit at the front of the tab strip. *Rules* send matching tabs to a group; the first rule that matches wins. Add, delete, switch off, and drag either list to reorder (arrow keys on the handle work too). Changes save as you go, and a "Test an address" box shows which rule a URL would hit. Renaming or recoloring a group changes the open group to match. Everything lives in `chrome.storage.sync`, so every machine signed into Chrome gets the same groups and rules.
- **Patterns.** Written the way you'd say them. No protocol means any protocol. A bare domain like `github.com` matches both `github.com` and `www.github.com`; `www.github.com` matches only www; `*.bsky.app` matches bsky.app and every subdomain. The *subpages* switch also matches everything below the path (`github.com/jakobo` → `github.com/jakobo/tablature`, never `github.com/jakobonew`). `*` matches anything. The query string and `#fragment` are ignored. Rules from 0.1 and 0.2 are migrated automatically.
- **Setup.** Installing opens the settings page at a short setup guide: why Chrome's saved copies of groups pile up on the bookmarks bar, how to reopen and clear them, turning off Chrome's tab group sync where Chrome lists it (with a button to its settings page), and adding groups. Chrome doesn't let extensions read its sync settings, so Tablature can't check this for you.
- **Already-open tabs.** On install, on browser start, on any new window and on every rule change, it sorts every tab, not only new ones.
- **Tabs leave groups too.** A tab in one of your groups that moves to a page no rule sends there (another GitHub repo, say) is taken out of the group, and a group that empties disappears. If a rule sends it to a different group, it moves there instead. A link opened in a new tab from a grouped tab lands in that group (Chrome does this), and it leaves the same way once it navigates off the group's pages. Groups you made yourself, tabs you dragged in by hand, and new-tab or `chrome://` pages are left alone.
- **One group per name.** Same-name groups (case and whitespace ignored) are merged automatically. Tablature doesn't start a second group by a name that's already open in another window: a matching tab there stays where it is, ungrouped, and the toolbar button offers **Return to *group***, which moves it into its group and shows it. When that group closes, those tabs get their own. If you'd rather tabs move to their group's window on their own, pick that on the options page. An emptied group disappears on its own; Chrome has no delete call for groups.
- **Groups at the front.** Ruled groups sit right after pinned tabs, in the order they first appear in the rules.
- **More events.** New tabs, URL changes (including single-page-app navigation), tabs dragged between windows, prerender tab swaps, new windows, and groups that get their title late after a session restore.
- **Manual moves stick.** Drag a tab out of a group by hand and the extension leaves that tab alone until it closes. "Forget manual moves" on the options page resets that.
- **Groups across machines.** Each machine shares a snapshot of its named groups (up to 50 tabs each) through Chrome sync. The toolbar button lists, per machine, the tabs in each group that aren't open here, with **Open** to bring them into the same-name group in this window. Nothing opens or closes on its own, and closing a tab on one machine never closes it on another. Machines unseen for 30 days are dropped. Turn sharing off or rename the machine on the options page.

### How sharing is stored

Settings are shared by every machine. For groups' tabs, each machine writes only its own keys, so machines never overwrite each other:

- `groupList`: `[{ id, name, color }]`; `rules.n` and `rules.0`, `rules.1` ...: `[{ id, pattern, group, subpages, enabled }]` in chunks under the 8 KB item limit
- `m:<machineId>`: `{ name, at }`
- `g:<machineId>:<group name>`: `{ title, color, tabs: [{ u, t }], more, at }`

Chrome sync allows about 100 KB in total and 8 KB per item, so each group is trimmed to fit (`more` counts what was left out), and the per-group cap drops when many machines and groups share the space. Snapshots are written a few seconds after a change and at most every 15 seconds.

## Chrome's saved copies of groups

Chrome keeps a saved copy of every tab group and pins it to the bookmarks bar. The copy stays after the group's tabs or window close, and Chrome makes it on the local computer whether or not sync is on: turning off *History and tabs* doesn't stop it. An extension can't see, reopen or delete saved copies (`chrome.tabGroups` covers open groups only). So when a group is closed and a matching tab opens, Tablature starts a new group, and Chrome pins another copy beside the old one. To keep the bookmarks bar clean:

1. Reopen a closed group by clicking it on the bookmarks bar (or in Chrome's *Tab groups* menu). Tablature adds matching tabs to it, so no new copy appears.
2. Delete or unpin extra closed copies: right-click one on the bookmarks bar and choose *Delete group* or *Unpin*. To keep saved groups off the bar altogether, right-click the bookmarks bar and uncheck *Show Tab Groups*, if your Chrome has that option.
3. If your Chrome's sync settings list *Saved tab groups* (or *Tab groups*), turn it off, so copies from your other computers don't arrive. Newer versions don't list it on its own.

## Install

Install [Tablature from the Chrome Web Store](https://chromewebstore.google.com/detail/hnganihdjhglhignhnpgongplidbclol). Chrome keeps it up to date. The settings page opens with setup steps; pin Tablature to the toolbar to see other machines' groups.

A store install and an unpacked install have different extension IDs, so they don't share settings or groups through Chrome sync. Use the same kind of install on every machine.

### Unpacked

1. Download `tablature-<version>.zip` from the [releases](https://github.com/theCodeDrift/tablature/releases) and unzip it, or use a checkout of this repo.
2. Open `chrome://extensions` and turn on Developer mode.
3. Click **Load unpacked** and pick the unzipped folder.
4. The settings page opens with setup steps. Pin Tablature to the toolbar: its popup shows other machines' groups, and **Settings** there opens the groups and rules.

The manifest carries a `key`, so the extension ID is `efjdfbahfkmmadlabjpogbmecbidgbmo` wherever it is loaded from. Chrome sync storage is per extension ID, so this is what lets two machines share rules and groups. To test sharing, install it on two computers signed into the same Chrome profile with sync on.

To update, unzip the new version over the old folder and click the reload icon on `chrome://extensions`. Settings and rules are kept.

## Release

```
npm run package         # dist/tablature-<version>.zip for unpacked installs, needs python3
npm run package:store   # dist/tablature-<version>-store.zip for the Chrome Web Store
npm run store:assets    # store/ screenshots and promo tile, from the real extension
```

Versions come from changesets (below); `npm run bump` applies the pending ones to `package.json`, `manifest.json` and `CHANGELOG.md`. The store refuses a version it has already seen.

### Chrome Web Store

The listing text, permission justifications and privacy answers are in [`store/LISTING.md`](store/LISTING.md), the privacy policy in [`store/PRIVACY.md`](store/PRIVACY.md), and the images in `store/`.

The store build leaves out the manifest's `key`, because the store refuses it and assigns its own ID: `hnganihdjhglhignhnpgongplidbclol`, listed at https://chromewebstore.google.com/detail/hnganihdjhglhignhnpgongplidbclol. A store install therefore has a different extension ID from an unpacked one, and they don't share settings or groups through sync. Use the same kind of install on every machine.

First submission:

1. Register at the [developer dashboard](https://chrome.google.com/webstore/devconsole) (one-time US$5 fee, 2-step verification required).
2. Privacy policy URL: https://thecodedrift.github.io/tablature/privacy/
3. **Add new item** and upload `dist/tablature-<version>-store.zip`.
4. Fill in the Store listing, Privacy practices, Distribution and Test instructions tabs from `store/LISTING.md`.
5. Submit for review. Review usually takes a few days.

Updates are automated; see below.

### Releasing a new version

1. Every pull request that changes what users see carries a changeset: run `npx changeset`, pick `patch`, `minor` or `major`, write the note for users, and commit the file under `.changeset/`. A **Changeset** check warns (without blocking) when one is missing; the `skip-changeset` label silences it for docs, CI and chores.
2. On each push to `main`, [`.github/workflows/release-changeset.yml`](.github/workflows/release-changeset.yml) opens or updates a **Version Packages** pull request. It applies the pending changesets with `npm run bump`: the new version in `package.json` and `manifest.json`, and the notes in `CHANGELOG.md`. Review it like any pull request and merge it when you want to release.
3. On that merge, [`.github/workflows/release.yml`](.github/workflows/release.yml) sees that tag `vX.Y.Z` doesn't exist yet, runs both test suites and builds both zips.
4. The **Submit to the Chrome Web Store** job waits for a required reviewer to approve it (the `chrome-web-store` environment). Once approved, it uploads the store zip and submits it for review; it goes live when Google approves it.
5. The workflow then tags `vX.Y.Z` and publishes a GitHub release with both zips and the version's `CHANGELOG.md` section.

Every other push to `main` stops at the version check. The Version Packages pull request is made with the workflow's own token, which starts no other workflows, so the version workflow dispatches the test workflow on its branch to produce the required checks. The repository setting *Allow GitHub Actions to create and approve pull requests* (Settings › Actions › General) must be on. The store job signs in to Google with Workload Identity Federation: Google issues a short-lived token only to a job in this repository's `chrome-web-store` environment, so no key is stored anywhere. On the Google side, the provider's attribute condition is `assertion.repository == "theCodeDrift/tablature" && assertion.environment == "chrome-web-store" && assertion.ref == "refs/heads/main"`, and the service account grants *Workload Identity User* to `principal://iam.googleapis.com/projects/369666980346/locations/global/workloadIdentityPools/github/subject/repo:theCodeDrift@1795/tablature@1470917365:environment:chrome-web-store`. That subject uses the owner and repository IDs, not their names, because this repository has GitHub's immutable subject claims on (`gh api repos/theCodeDrift/tablature/actions/oidc/customization/sub` shows the prefix). A grant to `repo:theCodeDrift/tablature:…` never matches and fails with `Permission 'iam.serviceAccounts.getAccessToken' denied`. The environment holds `GCP_WORKLOAD_IDENTITY_PROVIDER`, `GCP_SERVICE_ACCOUNT`, `CWS_PUBLISHER_ID` and `CWS_ITEM_ID` as variables. `node scripts/cws-publish.mjs status` prints the item's store status, given those IDs and a token in `CWS_ACCESS_TOKEN` (for example from `gcloud auth print-access-token --impersonate-service-account=… --scopes=https://www.googleapis.com/auth/chromewebstore`).

Listing text, screenshots and privacy answers have no API; change them on the dashboard.

## Test

```
node --test
```

Covers the pure logic in `lib.js` and `sync.js` (pattern matching, placement, migration, storage chunking, merge and order planning, snapshots).

```
npm install
npx playwright install chromium   # once
npm run test:browser
```

Loads the extension unpacked in Playwright's Chromium and drives it: sorting already-open tabs, new tabs, navigation (including single-page-app `pushState`), same-name merges, group order, manual moves, the settings page (adding, dragging, renaming, deleting groups and rules, setup steps), sharing between machines and the popup, tabs whose group is open in another window and **Return to**, and a service worker restart. Every http(s) request is answered locally, so it needs no network. Set `CHROME=/path/to/chrome` to use another Chromium build.

## Not yet

- Importing rules from Tab Auto Group.

## License

Copyright 2026 Jakob Heuser. Licensed under the [Apache License, Version 2.0](LICENSE).

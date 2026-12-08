# tablature

## 0.5.0

[Compare with v0.4.1](https://github.com/theCodeDrift/tablature/compare/v0.4.1...v0.5.0)

### Minor Changes

- 3f5b9ed: Tablature no longer starts a second group with the same name in another window. Before, each window got its own copy of a group, and Chrome saved every copy on the bookmarks bar. Now, when a tab matches a group that's already open in another window, the tab stays where it is, ungrouped. Click the Tablature button on that tab to get **Return to _group_**, which moves the tab into its group and switches to that window. A tab you drag out of its group into a new window works the same way. When the other window's group closes, tabs left ungrouped because of it get their own group. If you'd rather tabs move to their group's window on their own, choose that under **Behavior** in settings.
- 2fa226c: The toolbar popup now lists the computers that have your groups and rules, and when each was last seen. Tablature no longer copies the tabs in your groups to your other computers, so the popup's per-group tab lists and **Open** buttons are gone; your groups and rules still sync as before. Tab addresses and titles that earlier versions saved to Chrome sync are deleted when each computer updates. On the settings page, "Share this machine's groups" is now "List this machine on my other computers", and your choice is kept.

### Patch Changes

- 1092b1d: The setup guide on the settings page now explains where the extra groups on your bookmarks bar come from. Chrome keeps its own saved copy of every group, even with sync off, and extensions can't remove those copies. The guide shows how to reopen a closed group so no new copy appears, how to delete or hide the extra copies, and that newer versions of Chrome have no separate tab group sync setting to turn off.
- 263785d: A tab that Tablature can't group, such as one in a popup or an installed app's window, no longer stops it from sorting the rest of your tabs or merging duplicate groups. A tab that fails is tried again a moment later.

## 0.4.1

[Compare with v0.4.0](https://github.com/theCodeDrift/tablature/compare/v0.4.0...v0.4.1)

### Patch Changes

- 73da620: The popup keeps up while it is open: tabs you open, with **Open** or any other way, drop off its list of what is missing here, and a group you expanded stays expanded. Before, it could keep listing tabs that **Open** had just opened until you closed and reopened it.

## 0.4.0

[Compare with v0.3.0](https://github.com/theCodeDrift/tablature/compare/v0.3.0...v0.4.0)

First release on the Chrome Web Store.

- **Tabs leave groups too.** A tab in one of your groups that moves to a page no rule sends there is taken out of the group, and a group that empties disappears. If a rule sends it to a different group, it moves there instead.
- **Links opened from a grouped tab** land in that group (Chrome does this) and leave it the same way once they navigate off the group's pages.
- Store listing, privacy policy and images in `store/`.
- Licensed under Apache 2.0.

## 0.3.0

[Compare with v0.2.0](https://github.com/theCodeDrift/tablature/compare/v0.2.0...v0.3.0)

Test build.

- **Settings rebuilt.** A _Tab groups_ list (name, color, drag to set strip order) and a _Rules_ list (pattern, subpages switch, on/off, target group, drag to set priority). Changes save as you go, and **Test an address** shows which rule a URL hits.
- **Patterns.** No protocol means any protocol; `*.bsky.app` matches all subdomains; the _subpages_ switch also matches everything under the path.
- **Setup guide.** Opens on install, with a button to Chrome's sync settings so you can turn off its tab group sync.
- Rules from 0.2 are migrated automatically.

## 0.2.0

First test build.

# Chrome Web Store listing

Item ID `hnganihdjhglhignhnpgongplidbclol`: https://chromewebstore.google.com/detail/hnganihdjhglhignhnpgongplidbclol. https://thecodedrift.github.io/tablature/ redirects there.

Everything the developer dashboard asks for, ready to paste. Images are in this
folder and are rebuilt with `npm run store:assets`. The package is built with
`npm run package:store` (writes `dist/tablature-<version>-store.zip`).

## Store listing tab

**Name** (from the manifest): Tablature

**Summary** (from the manifest, 128 of 132 characters):
Sorts tabs into named groups by URL rule and keeps one group per name, with the same groups and rules on every computer you use.

**Category:** Workflow & Planning

**Language:** English

**Description:**

```
Tablature puts your tabs into tab groups by site, and treats a group's name as its identity: there is one "Social" group, never seven.

WHAT IT DOES
• Rules you can read. Type a site like github.com and pick a group. Bare domains match www too, *.example.com matches every subdomain, and a "subpages" switch covers everything under a path. The first matching rule wins, and a "Test an address" box shows which rule a page would hit.
• One group per name. Groups with the same name are merged, and a second group by a name already open in another window is never started: the toolbar button sends the tab to its group instead.
• Tabs follow your rules both ways. A tab that navigates to a matching site joins its group. A tab that leaves its group's sites leaves the group, and an empty group disappears.
• Groups at the front. Your groups line up right after pinned tabs, in the order you set.
• Already-open tabs too. Installing, starting Chrome, opening a window or changing a rule sorts every tab, not only new ones.
• Your choices stick. Drag a tab out of a group by hand and Tablature leaves it alone until it closes.
• The same rules on every computer. Groups and rules sync through your Chrome profile, and the toolbar button lists the computers that have them and when each was last seen.

PRIVATE BY DESIGN
Tablature has no server, no analytics and no ads. Your settings are stored with Chrome sync in your own Google account. It reads tab addresses, never page content, and your tabs stay on the computer they're open on.

TIP
Chrome saves and syncs tab groups by itself, which can bring back copies of groups Tablature merged. The setup guide that opens on install shows how to turn that off.
```

**Graphic assets:**
- Store icon: `icons/icon128.png` (128x128, 96px artwork with transparent padding)
- Screenshots (1280x800): `screenshot-1-strip.png`, `screenshot-2-rules.png`, `screenshot-3-machines.png`
- Small promo tile (440x280): `promo-small-440x280.png`
- Marquee promo tile (1400x560): `promo-marquee-1400x560.png`

**Official URL:** none (needs a verified site in Search Console)
**Homepage URL:** https://github.com/theCodeDrift/tablature
**Support URL:** https://github.com/theCodeDrift/tablature/issues

## Privacy practices tab

**Single purpose:**
Tablature organizes the browser's tabs into named tab groups according to URL rules the user writes, with the same rules on each of the user's computers.

**Permission justifications:**

- `tabs`: Tablature reads each tab's URL to match it against the user's grouping rules. Without it the extension cannot tell which group a tab belongs in.
- `tabGroups`: Tablature creates, names, colors, merges and reorders tab groups, which is the extension's purpose.
- `storage`: Saves the user's groups, rules and options (storage.sync, so they follow the user's Chrome profile), each computer's name and when it was last seen so the others can list it (storage.sync), this computer's name and ID (storage.local), and which tabs the user moved by hand (storage.session).

**Remote code:** No, I am not using remote code. All JavaScript is in the package.

**Data usage** (check these boxes):
- Web history: Yes. Tab URLs are read on the computer to apply the user's rules. They are not stored or sent anywhere.
- Everything else (personally identifiable information, health, financial, authentication, personal communications, location, user activity, website content): No.

**Certify all three:**
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL:** https://thecodedrift.github.io/tablature/privacy/ (served from the `gh-pages` branch; update `privacy/index.html` there when `store/PRIVACY.md` changes)

## Distribution tab

- Visibility: Public (or Unlisted for a soft launch: only people with the link can install it)
- Regions: All regions
- Pricing: Free

## Test instructions tab (for the reviewer)

```
No account or login needed. After installing, the settings page opens with a short setup guide.
1. Click "+ Add group", name it "Code". Click "+ Add rule", type github.com and choose Code.
2. Open https://github.com in a new tab: it joins a "Code" tab group.
3. In that tab, go to https://example.com: it leaves the group, and the empty group disappears.
The toolbar popup lists the computers signed into the same Chrome profile that have these groups and rules; on a single computer it shows this one and says "No other machines yet."
```

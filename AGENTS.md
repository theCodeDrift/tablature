# AGENTS.md

Notes for coding agents working on Tablature. The [README](README.md) explains what the extension does, how it stores data, and how to build, test and release it; read it first.

## How changes reach `main`

Nobody pushes to `main` directly. What you do depends on whether the person you are working for is a collaborator on `theCodeDrift/tablature`. Check with:

```
gh api repos/theCodeDrift/tablature/collaborators/<login>/permission --jq .permission
```

`admin`, `maintain` or `write` means collaborator. Anything else, or an error, means not.

### Collaborators: pull requests

1. Branch from `main`. Keep one change per branch.
2. Commit with a message that says what changed for the user (see `git log` for the style).
3. If the change is visible to users, add a changeset with `npx changeset`.
4. Run the tests (below) and note the results in the pull request.
5. Open a pull request against `main`, then see it through: [Merging your own pull request](#merging-your-own-pull-request).

If the change fixes an issue, reference it in the pull request (`Fixes #123`).

### Merging your own pull request

**An agent working for a collaborator merges a pull request it opened once every check on the head commit has passed.** Don't stop and wait for a person to press the button.

- **Every check on the current head commit passed:** `Unit tests` and `Browser test` (both required) and `Changeset` (advisory). A check still running is not a pass, and a pass on an earlier commit doesn't count for the current one.
- **Merge with rebase**, the only method `main` allows:

  ```
  gh pr checks <n> --repo theCodeDrift/tablature    # all pass on the head commit
  gh pr merge <n> --repo theCodeDrift/tablature --rebase
  ```

- **Leave the merge to the maintainer** when the pull request changes `.github/workflows/`, adds a permission to `manifest.json`, or the maintainer said to wait. Say it's ready and stop.
- **Never touch the Version Packages pull request.** Don't approve, merge, edit or push to it. It needs an explicit approval from the maintainer, which no app or agent token can give, and merging it is the release. See [Driving a release](#driving-a-release).

A flaky check is a bug. You may re-run it once to unblock, but it gets a pull request that fixes the cause either way, even when the re-run passes.

### Everyone else: issues

Without write access, don't open pull requests with code. Open an issue instead, and make it reproducible:

- **Chrome version** and **Tablature version** (from `chrome://extensions`), and whether it is the store or unpacked install.
- **The groups and rules involved**, as written on the settings page.
- **Steps to reproduce**, starting from a fresh window: which URLs to open or navigate to, in order.
- **What you expected** and **what happened** (a screenshot of the tab strip helps).

A bug report the maintainer cannot reproduce from those steps will be closed or sent back. Feature requests should also describe the situation that calls for the feature.

## Tests

```
node --test             # unit tests for lib.js and sync.js
npm run test:browser    # drives the real extension in Playwright's Chromium
```

The browser test needs `npm install` and `npx playwright install chromium` once. Both suites should pass before a pull request is opened. A behavior change should come with a test that covers it.

## Driving a release

The README's [Release](README.md#releasing-a-new-version) section says how the pipeline works. This is what to do, in order, when the maintainer asks for a release. Two steps are always theirs: approving and merging the Version Packages pull request, and approving the `chrome-web-store` deployment. Your part is to check, ask with URLs, wait, and verify.

1. **Find the Version Packages pull request** (read it; never change it). `gh pr list --repo theCodeDrift/tablature --head changeset-release/main`. If there is none, no changesets are pending and there is nothing to release.
2. **Check it.** The diff should bump `version` in `package.json` and `manifest.json` to the same value, add that version's section to `CHANGELOG.md`, and delete the consumed `.changeset/*.md` files. Nothing else.
3. **Check its tests.** The pull request is opened by `github-actions[bot]`, so its own `pull_request` runs sit at *action required* and never run. The checks that count come from the `workflow_dispatch` run of **Validate** that the version workflow starts on the branch. Read them from the head commit, not from `gh pr checks`, which shows nothing:

   ```
   sha=$(gh pr view <n> --repo theCodeDrift/tablature --json headRefOid --jq .headRefOid)
   gh api repos/theCodeDrift/tablature/commits/$sha/check-runs --jq '.check_runs[] | .name+" "+.conclusion'
   ```

4. **Hand it to the maintainer.** `main` requires an explicit approval on changes not attributed to a person, so the bot-authored pull request shows as `BLOCKED` until the maintainer approves it. Send them its URL with what you checked in steps 2 and 3, and ask them to approve and merge it (**Review changes** → **Approve**, then **Rebase and merge**). Wait for the merge.
5. **Ask for the store approval.** The maintainer's merge starts **Release** on `main`: `Check for a new version` → `Test and package` → `Submit to the Chrome Web Store`, which waits. Find the run with `gh run list --repo theCodeDrift/tablature --workflow Release --branch main --limit 1` and send the maintainer its URL: **Review deployments** → `chrome-web-store` → **Approve and deploy**.
6. **Verify.** When the run finishes:
   - The submit job's log ends with `Submitted: PENDING_REVIEW` (or says the store already has the version). Google's review takes hours to days, and the version goes live on its own after it.
   - Tag `vX.Y.Z` exists: `gh api repos/theCodeDrift/tablature/git/matching-refs/tags/vX.Y.Z`.
   - The GitHub release `vX.Y.Z` exists with both zips and is published, not a draft: `gh release view vX.Y.Z --repo theCodeDrift/tablature`. If it is a draft, publish it with `gh release edit vX.Y.Z --repo theCodeDrift/tablature --draft=false --latest`.
7. **Report** the store state, the tag and the release URL to the maintainer.

### When a release job fails

Re-run only what failed: `gh run rerun <run-id> --failed --repo theCodeDrift/tablature`. The tests and zips are reused. The store job asks for approval again, so send the maintainer the URL again. Every step is safe to repeat: the submit script skips a version the store already has, and the tag step refuses to move an existing tag.

Failures seen so far, from the submit job's sign-in step:

| Error | Cause | Fix (Google Cloud project `annular-axe-498319-j6`) |
| --- | --- | --- |
| `unauthorized_client` … `rejected by the attribute condition` | The provider's attribute condition doesn't match the job. | Set it to the condition in the README. |
| `Permission 'iam.serviceAccounts.getAccessToken' denied` | The *Workload Identity User* grant on `tablature-publisher` names the wrong subject. This repository's subject is ID-based: `repo:theCodeDrift@1795/tablature@1470917365:environment:chrome-web-store`. | Grant that principal, exactly as in the README. |

Both fixes are console changes only the maintainer can make. Give them the URL and numbered steps: which page, which button, what to paste. Don't describe where things are in the console. Google takes a minute or two to apply a change, so wait before re-running.

### What you can't do from an agent token

- **Push changes under `.github/workflows/`.** That needs the `workflows` scope. Ask the maintainer to push, or use their credentials if they've allowed it.
- **Approve or merge the Version Packages pull request, or approve the store deployment.** Those are always the maintainer's, even with their credentials available.
- **Read the store status directly.** `node scripts/cws-publish.mjs status` needs a Google token for the service account; the submit job's log is the record.

## Things to keep in mind

- **Changesets and versions.** A pull request that changes what users see adds a changeset (`npx changeset`; the note is written for users). Never edit `version` by hand: the Version Packages pull request bumps `package.json`, `manifest.json` and `CHANGELOG.md` from the changesets, and merging it starts the release workflow, which submits to the Chrome Web Store once a maintainer approves (see the README's Release section).
- **The manifest `key`.** It pins the unpacked extension ID so machines share sync storage. Don't remove or change it; the store build strips it on its own.
- **Permissions.** Adding a permission changes the Chrome Web Store review and the privacy disclosures. If you add one, update `store/LISTING.md` and `store/PRIVACY.md` in the same pull request.
- **Store assets.** Screenshots in `store/` are generated by `npm run store:assets`. If you change the settings page or popup visibly, regenerate them.
- **No network.** Tablature has no server, analytics or remote code, and the privacy policy says so. Keep it that way.

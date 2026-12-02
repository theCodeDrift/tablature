# Changesets

Each file here is a release note waiting for the next version. Add one with `npx changeset` in any pull request that changes what users see: pick `patch`, `minor` or `major` and write the note for users.

The **Release Version PR** workflow collects them into a "Version Packages" pull request that bumps the version in `package.json` and `manifest.json` and adds the notes to `CHANGELOG.md`. Merging that pull request starts the release. See the README's Release section.

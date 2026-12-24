# Publishing to npm

`.github/workflows/release.yml` publishes with npm Trusted Publishing (GitHub
OIDC). There is no `NPM_TOKEN`: merging the "chore: version packages" PR
publishes every package whose version is not on npm yet.

Each package needs a Trusted Publisher on npmjs.com (repository `EdV4H/alchemy`,
workflow `release.yml`, no environment). npm only accepts that setting for a
package that already exists, so a new package needs one manual publish first.

## New packages

On your machine, as a maintainer of `@edv4h`, with npm >= 11.15:

```bash
npm login --registry=https://registry.npmjs.org/
git switch main && git pull && pnpm install
scripts/first-publish.sh
```

It publishes the packages that are not on npm, then sets the Trusted Publisher
for every package that lacks one. Only npm's browser / 2FA prompt is left to
you; choose "skip 2FA for the next 5 minutes" there. It is safe to run again.

To set only the Trusted Publishers, run `scripts/setup-npm-trusted-publishers.sh`.

If the Release job fails with `404 Not Found` on publish, the package has no
Trusted Publisher. Fix that and re-run the job.

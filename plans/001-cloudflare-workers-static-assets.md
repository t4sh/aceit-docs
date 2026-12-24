# Fit-test the Aceit starters on Cloudflare Workers Static Assets

**Decision to make:** Can a writer update one file in a private GitHub repo, review a preview, and publish a public Eleventy site on Workers Free? Test the hosting workflow on existing Aceit sites before choosing a starter for the blog.

## Baseline

Inspected on 23 November 2026. Counts and largest-file sizes come from the existing local `out/` directories. Repeat the measurements after a clean build. All three repos have an npm lockfile and pin Node `v24.22.3` in `.nvmrc`.

| Run order | Repository and inspected revision | Hosted build | Existing files | Largest file |
|---|---|---|---:|---:|
| 1 | aceit-docs · `891db76 docs: 📝 document hosted preview URLs` | `npm run build` | 56 | 97,548 bytes |
| 2 | aceit-kit-starter · `3cb9d99 docs: 📝 document hosted preview URLs` | `npm run build:production && npm run verify:build` | 28 | 72,920 bytes |
| 3 | aceit-demo-kit · `37037a1 docs: 📝 document hosted preview URLs` | `npm run build` | 246 | 352,911 bytes |

Each build emits a multi-page site in `out/`. Use that directory as the deployment artifact. The two kits also produce flat and single-page editions for other uses. The largest existing site is well within the Workers Free limits of 20,000 files per version and 25 MiB per file. [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)

## 1. Establish the pilot

Start with **aceit-docs** because it exercises the Markdown publishing loop. Use an isolated Worker per repo with the name `<repo>-fit` on the account’s `workers.dev` subdomain. Use a private pilot repo for each source that is public, so the trial exercises the intended GitHub permissions. For copies, bring across the selected source revision and lockfile and keep inherited deployment and package-publishing workflows disabled. Use existing Cloudflare Pages demos as comparison sites. Defer domain registration and DNS changes until after the pilot.

In a fresh checkout of each pilot, select the Node version in `.nvmrc`, install with `npm ci` including development dependencies, then run the baseline checks below. Verify the Node version in the Workers build log as well. If the checkout has advanced, recheck the build script, output directory, and test routes against the table.

| Repo | Baseline checks | What the hosted test must exercise |
|---|---|---|
| aceit-docs | `npm run check` | Open `/guides/writing-pages/` directly, reload, use search to reach an article, and follow a heading link. Check that the nested page loads its styles and `/assets/search-index.js`. |
| aceit-kit-starter | `npm run verify`, then run the hosted build from the table with the pilot settings below | Open `/examples/fieldnotes/`, confirm compiled Tailwind styling and the Fieldnotes download, then request a missing URL and confirm the custom 404 page. |
| aceit-demo-kit | `npm run lint` and `npm run build` | Deep-link to `/jobs/`, use a filter, open `/dashboard/` directly, and switch the theme. Compare missing assets or JS errors with the existing demo at the same source revision. |

For the kit starter, leave `ELEVENTY_PATH_PREFIX` empty because the Worker serves the site at its root. Set `SITE_INDEXABLE=false` for the pilot and set `SITE_BASE_URL` to the pilot origin for its stable build. Check that the preview’s `robots.txt` disallows crawling and that its HTML omits canonical links. Its existing GitHub Pages workflow uses a repository path prefix, which would point assets to the wrong place here.

## 2. Connect the private repo to Workers Builds

Give the Cloudflare GitHub App access to the selected pilot repos. In each repo root, add a `wrangler.jsonc` for its Worker. This example is for the docs pilot. Use the matching Worker name for each kit.

```json
{
  "name": "aceit-docs-fit",
  "compatibility_date": "2026-11-23",
  "assets": {
    "directory": "./out",
    "html_handling": "auto-trailing-slash"
  }
}
```

For **aceit-kit-starter** also set `assets.not_found_handling` to `"404-page"` to serve its generated `out/404.html`. The assets-only configuration serves the other kits directly and returns a 404 for unknown paths. [Static assets](https://developers.cloudflare.com/workers/static-assets/) · [HTML routing](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/)

In Workers Builds select the repo root, `main` as the pilot production branch, and the hosted build command from the baseline table. Set the deploy command to `npx wrangler deploy`. Enable preview builds with `npx wrangler preview`. Record the deployed revision and open the stable pilot URL signed out. Confirm the site loads publicly and the source repository still requires GitHub authorization. [Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) · [GitHub integration](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/)

## 3. Prove the daily publishing loop

1. In the docs pilot, edit a visible sentence in `src/pages/docs/guides/writing-pages.md` on a branch. Open a pull request. In a signed-out browser, open the preview link from its GitHub check. Confirm the new sentence appears there and the previous sentence is still on the stable pilot URL.
2. Merge the pilot edit. Confirm the new sentence appears on the same stable URL after the automatic build. Record elapsed time from push to usable preview and from merge to public update. Repeat the preview and publish checks with a small visible change in each kit.
3. On each stable pilot URL, run the repo-specific checks above. Test `/`, a nested page with and without its trailing slash, a linked stylesheet or script, and a unique missing route. Expect a final 200 with the right page on valid routes, the right content type for the asset, and HTTP 404 on a miss. Compare the browser view with the same source revision on Pages when available, or with the clean local build. Attribute differences to the starter, a third-party resource, or Workers.
4. On the docs pilot, restore the previous deployment using Workers rollback. Confirm the old sentence returns at the stable URL. Bring the pilot Git branch back into agreement with the intended content and verify the next automatic deployment. [Workers rollbacks](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)

## 4. Make the hosting decision

Record one row per repo with its tested revision, stable URL, PR preview URL, build minutes, publishing times, route and interaction results, and any manual intervention. Record rollback separately for the docs pilot.

**Adopt Workers for the writing site** if the docs pilot passes the private-repo → preview → public update → rollback sequence, the expected links and assets work, and routine publishing fits the Free plan without a manual deploy. A failure confined to one kit belongs in that kit’s row. If a shared hosting step fails, record the failing revision and build log, correct the integration on the docs pilot, and repeat that step before rolling it out to the other two.

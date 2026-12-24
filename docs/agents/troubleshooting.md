# Docs troubleshooting

| Symptom | What to inspect and change | Verify |
| --- | --- | --- |
| Setup reports EEXIST | A folder already uses that name. Choose a new sibling directory to keep both projects intact. | Check `aceitMode` in the new package.json. |
| A page is missing from the sidebar | Put it under `src/pages/docs/` so it inherits the docs layout and tag. Give it a unique `eleventyNavigation.key`. Match the parent key exactly or omit it for a top-level page. | Run `npm run check` and follow the link from `out/index.html`. |
| Navigation fails during the build | The diagnostic names a duplicate key, missing parent or cycle. Trace each parent to a top-level entry. | Run `npm run check`. |
| A heading link breaks from disk | Use the generated heading ID, including suffixes for repeated headings. Keep site links root-relative in Markdown so the build can rewrite them. | Run `npm run check`, then open the nested page from disk. |
| Search misses a new article | Rebuild and check its URL and heading in `out/assets/search-index.js`. Copy the entire output directory, including assets. | Run `npm run check` then `npm run check:offline` with Chrome installed. |
| A file-backed code fence fails | Put the source under `src/examples/`, use a path relative to that directory and leave the fence body empty. | Run `npm run check` and compare the rendered source. |
| Canonical URLs are missing or wrong | For public builds set `SITE_BASE_URL` to the final HTTP(S) URL including any subpath. Local builds omit canonical URLs by default. | Run `npm run build` and check `out/sitemap.xml`. |
| Agent instructions drift | Edit only `AGENTS.md`, then run `npm run sync:agent-docs`. | Run `npm run check:agent-docs`. |

Minimal projects start with one Markdown page. The browser check adds a nested fixture to a temporary build, so you can edit the homepage without keeping a sample guide.

## Section validation

When a build reports `[sections]`, start with the field path in the error. For example, `docs-page.eleventyNavigation.key` identifies the sidebar key in the article front matter. Check the [section reference](sections.md) and correct the input at its source. If you intentionally changed the contract, update [the registry](../../src/_data/sectionRegistry.json) and run `npm run sections:generate`. Run `npm run check:sections` to verify the reference and render the site.

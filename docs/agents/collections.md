# Markdown collections

Run one command from the project root to install a recipe. Each recipe owns one folder under `src/pages/`. The command creates a listing, directory data and an editable sample. It refuses to replace an existing directory. Keep each collection you want and leave the others uninstalled.

| Command | Listing | Entry fields beyond title and description |
| --- | --- | --- |
| `npm run collection:add -- projects` | `/projects/` | `client` |
| `npm run collection:add -- posts` | `/posts/` | `author`, `date` |
| `npm run collection:add -- team` | `/team/` | `role` |
| `npm run collection:add -- products` | `/products/` | `price` as display text |
| `npm run collection:add -- releases` | `/release-notes/` | `version`, `date` |
| `npm run collection:add -- testimonials` | `/testimonials/` | `attribution` |

## Publish a post

After installing posts, save this as `src/pages/posts/field-test.md`.

```markdown
---
title: Testing a trail map
description: Three checks before printing the next edition.
author: Sam Rivera
date: "2026-06-18"
---

## Walk the route

Check the turns, time the walk and confirm the location of each sign.
```

Run `npm run build`. Open `/posts/` from the sidebar and follow the title to `/posts/field-test/`. Search for the title or a heading. Pages also appear in the sitemap when a publishing URL is configured.

Use one Markdown file per entry. Choose lowercase filenames with hyphens, reserve `index.njk` for the listing and let Eleventy derive the URL. Keep public filenames stable. Use text for each label and a quoted ISO date. Posts and releases sort newest first, with the higher release version first on a shared date. Other lists sort by title.

## Publish a release

The showcase already includes releases. Minimal sites can install the recipe once. The timeline at `/release-notes/` keeps the original version links. Select a version badge to open its detail page. A release description is optional. Save the next entry as `src/pages/releases/1.2.1.md`.

```markdown
---
version: 1.2.1
date: "2026-06-24"
title: Updated walking times
description: The guide now accounts for the bridge detour.
---

## Changed

Allow an extra ten minutes to reach the east bank.
```

Use a unique three-part numeric version without a leading `v`. Use level-two headings for the changes. The timeline nests them under each version and generates links such as `#version-1-2-1-changed`. A zero patch keeps the short form, such as `#version-1-2`. Use site-root links so the same Markdown works on both pages.

## Verify changes

Run `npm run check` after editing. Run `npm run check:offline` to exercise offline navigation in Chrome. If you retire a recipe, remove its folder from the source after saving your content, then build into a fresh output directory to avoid publishing stale pages. The showcase timeline also has a page at `src/pages/docs/release-notes.njk` and links in the guides. Keep that page for an empty timeline or update the links if retiring the entire page.

---
title: Reference
description: The small set of conventions behind this starter.
permalink: /reference/
eleventyNavigation:
  key: Reference
  order: 4
---

## Scripts

| Command | Result |
| --- | --- |
| `npm run dev` | Local preview with live reload |
| `npm run build` | Production output in `out/` |
| `npm run check` | Test and build the site, verify navigation, links and anchors, and compare agent instructions |
| `npm run check:offline` | Test sidebar and search links from disk in Google Chrome |

## Page data

Every page in `src/pages/docs/` inherits the docs layout and collection tag. Give each page a `title`, `description`, `permalink`, and `eleventyNavigation` entry.

## Deployment

Publish `out/` to your static host. The build rewrites links to relative paths and writes the search index to `assets/search-index.js`, so the same folder works under a subpath and directly from disk.

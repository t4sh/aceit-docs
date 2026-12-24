# Section reference

Generated from [`src/_data/sectionRegistry.json`](../../src/_data/sectionRegistry.json). Run `npm run sections:generate` after editing the registry.

Use Markdown for articles, callouts and code. Sidebar and timeline macros run in Nunjucks templates.

Required arrays need at least one item. Each item must match the type before `[]`. Text must contain a non-space character.

## Article heading and sidebar data (docs-page)

- Source file [`src/_includes/layouts/docs.njk`](../../src/_includes/layouts/docs.njk)
- Working example [`src/pages/docs/index.md`](../../src/pages/docs/index.md)
- Use `Markdown front matter`.
- **Required** · `title` (`text`)
- **Optional** · `description` (`text`), `metaTitle` (`text`), `eleventyNavigation` (`navigation`), `starterHome` (`boolean`)
- Additional fields are allowed.

## Navigation list (sidebar)

- Source file [`src/_includes/macros/nav.njk`](../../src/_includes/macros/nav.njk)
- Working example [`src/_includes/layouts/docs.njk`](../../src/_includes/layouts/docs.njk)
- Use `navigation.render(items, currentUrl)`.
- **Required** · `items` (`item[]`), `currentUrl` (`text`)

## Release timeline entry (timeline-entry)

- Source file [`src/_includes/macros/timeline.njk`](../../src/_includes/macros/timeline.njk)
- Working example [`src/pages/docs/release-notes.njk`](../../src/pages/docs/release-notes.njk)
- Use `timeline.entry(id, version, date, dateLabel, title, url)`.
- **Required** · `id` (`id`), `version` (`text`), `date` (`date`), `dateLabel` (`text`), `title` (`text`)
- **Optional** · `url` (`text`)

## Markdown callout (callout)

- Source file [`lib/markdown-callouts.js`](../../lib/markdown-callouts.js)
- Working example [`src/pages/docs/guides/components.md`](../../src/pages/docs/guides/components.md)
- Use `> [!TIP]`.
- **Required** · `kind` (`NOTE` or `TIP` or `IMPORTANT` or `WARNING` or `CAUTION`), `body` (`text`)

## Fenced code block (code-block)

- Source file [`lib/code-blocks.js`](../../lib/code-blocks.js)
- Working example [`src/pages/docs/guides/components.md`](../../src/pages/docs/guides/components.md)
- Use `~~~js title="example.js" line-numbers`.
- **Optional** · `language` (`text`), `title` (`text`), `file` (`text`), `highlight` (`text`), `lineNumbers` (`boolean`), `wrap` (`boolean`)

## Tabbed code examples (code-group)

- Source file [`lib/code-blocks.js`](../../lib/code-blocks.js)
- Working example [`src/pages/docs/guides/components.md`](../../src/pages/docs/guides/components.md)
- Use `::: code-group sync="package-manager"`.
- **Required** · `labels` (`text[]`)
- **Optional** · `sync` (`text`)

## Input types

### navigation

- **Required** · `key` (`text`)
- **Optional** · `parent` (`text`), `order` (`number`), `title` (`text`)
- Additional fields are allowed.

### item

- **Required** · `url` (`text`), `title` (`text`)
- Additional fields are allowed.

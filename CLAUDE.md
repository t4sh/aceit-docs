# Agent instructions — aceit-docs

`AGENTS.md` is canonical. `CLAUDE.md` is its byte-identical mirror. Edit this file, then run `npm run sync:agent-docs`; `npm run check:agent-docs` verifies the pair.

## Common tasks

[Set up the optional CMS and component assets](docs/agents/extensions.md)

[Publish a Markdown collection](docs/agents/collections.md) · `npm run collection:add -- posts`

[Section reference](docs/agents/sections.md) · [Author a section](README.md#author-a-section) · `npm run check:sections`

[Choose minimal or showcase setup](README.md#start-a-new-project) · [Troubleshoot setup and builds](docs/agents/troubleshooting.md)

| Task | Working example | Check |
| --- | --- | --- |
| [Add a nested guide](src/pages/docs/guides/writing-pages.md#add-a-markdown-file) | [Packing list](src/examples/packing-list.md) | `npm run check` |
| [Include a tested example](src/pages/docs/guides/writing-pages.md#include-code-from-a-file) | [File-backed fence](src/pages/docs/guides/components.md#line-numbers-and-changes) | `npm run check` |
| [Check offline navigation and search](README.md#offline-check) | [Browser test](tests/offline.browser.js) | `npm run check:offline` |
| [Publish the site](src/pages/docs/guides/deploying.md) | [Public URL settings](src/_data/publishing.js) | `npm run build` |

## Hosted previews

Stable demos for `main` · [Cloudflare Pages](https://aceit-docs.pages.dev/) · [Vercel](https://aceit-docs.vercel.app/)

Use the Cloudflare Pages and Vercel checks on the same commit to find branch-specific preview URLs. Both providers are under evaluation on their free tiers. Choose the custom domain after the hosting decision.

## Agent memory

At session start, read `.agent-memory/index.yaml` when it exists. Use each entry's title, type, and status to select memories relevant to the current task, then read those memory files before acting. Recheck the index when the task changes. An empty `[]` index means there are no entries to load yet; continue normally.

## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues for `t4sh/aceit-docs`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical triage roles use their default label names. See `docs/agents/triage-labels.md`.

### Domain docs

Use a single-context layout with root `CONTEXT.md` and `docs/adr/` as needed. See `docs/agents/domain.md`.

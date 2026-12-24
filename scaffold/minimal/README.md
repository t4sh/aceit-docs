# Documentation guide

Run `npm ci` and `npm run dev`. Edit `src/pages/docs/index.md` and `src/_data/site.json`. Keep articles in plain Markdown and assign each a unique permalink and navigation key.

Run `npm run check` to build and validate the site. Open `out/index.html` directly from disk. Run `npm run check:offline` with Chrome installed to test a temporary nested page. Set `SITE_BASE_URL` for public builds.

Keep `AGENTS.md` and `CLAUDE.md` identical with `npm run sync:agent-docs`.

[Set up the optional CMS and component assets](docs/agents/extensions.md)

[Publish a Markdown collection](docs/agents/collections.md) · `npm run collection:add -- posts`

Consult the [section reference](docs/agents/sections.md) before editing a component. Change [the registry](src/_data/sectionRegistry.json) to define new inputs, run `npm run sections:generate`, then `npm run check:sections`.

[Diagnose a build or navigation problem](docs/agents/troubleshooting.md)

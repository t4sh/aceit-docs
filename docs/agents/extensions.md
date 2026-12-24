# Optional editor and component assets

## Try the editor

Run `npm run cms:build -- --demo`. Serve `out-cms/` as a separate static site over HTTPS and open `/admin/`. Choose **Work with Test Repository**. The test backend stores its own examples in the browser. It cannot change the site or read your project files.

The editor uses [Sveltia CMS](https://sveltiacms.app/docs/api/initialization). The HTML pins the browser bundle and checks its integrity. Opening the editor requires an internet connection for that bundle and its supporting modules. Normal builds and offline exports omit the editor.

## Connect a repository

Run `npm run cms:build -- OWNER/REPOSITORY BRANCH` with your own GitHub repository and branch. The branch defaults to `main`. The command only generates `out-cms/admin/index.html`. It never signs in, writes to GitHub or deploys the editor. Serve the generated directory separately. Rebuilding replaces its previous configuration.

- For [local editing](https://sveltiacms.app/docs/workflows/local), open the editor in Chrome, choose **Work with Local Repository** and select the root of your Git checkout.
- For remote editing, configure [GitHub authentication](https://sveltiacms.app/docs/backends/github) for the editor origin. Use a working branch for review. Saving remotely can commit directly to the configured branch. Keep credentials outside the generated HTML, source and build arguments.
- Restrict editing to trusted maintainers. Docs renders trusted HTML in Markdown. Use the source editor to preserve custom markup and code fences. Review changes before publishing. The CMS does not enforce repository permissions or replace build checks.

## Editable content

Edit existing Markdown articles, including their permalinks and sidebar metadata. Create new guides in the repository first. The showcase also supports release entries. All installed [collection recipes](collections.md) support new Markdown entries. Rebuild the editor after adding or removing a recipe or a guide. Uploaded media goes in `src/assets/images/uploads/`.

Run `npm run check` after content changes. To disable the editor, stop serving its separate directory. Leave the public build command unchanged.

## Component assets

[The asset rules](../../scripts/component-assets.cjs) inspect rendered elements. Add a rule for the marker a component already renders. Keep the shared layout and its global controls available on every page.

Only code blocks request their stylesheet and controls. The timeline loads a separate stylesheet. Reading controls load their script with the focus toggle. Keep new CSS and scripts in the Eleventy asset copy rules.

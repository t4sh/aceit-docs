const { Parser } = require("htmlparser2");

// Match rendered elements, including nested includes. Examples in code blocks and
// script strings must not cause downloads. Each dependency appears at most once.
function componentAssets(html) {
  const assets = new Set();
  let templates = 0;
  const parser = new Parser({
    onclosetag(tag) {
      if (tag === "template") templates--;
    },
    onopentag(tag, attrs) {
      if (tag === "template") templates++;
      if (templates) return;
      const classes = (attrs.class || "").split(/\s+/);
      if (classes.includes("code-block")) assets.add("code-blocks");
      if (classes.includes("release-timeline")) assets.add("timeline");
      if (Object.hasOwn(attrs, "data-focus-toggle")) assets.add("reading");
    },
  });
  parser.end(String(html));
  return [...assets];
}
module.exports = { componentAssets };

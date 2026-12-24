import sections from "../scripts/sections.cjs";

export function markdownCallouts(markdown) {
  markdown.core.ruler.before("inline", "callouts", ({ tokens }) => {
    for (const [index, open] of tokens.entries()) {
      if (open.type !== "blockquote_open") continue;
      const paragraph = tokens[index + 1];
      if (paragraph?.type !== "paragraph_open") continue;
      const inline = tokens[index + 2];
      const marker = inline.content.match(/^\[!([A-Z]+)\][ \t]*(?:\n|$)/i);
      if (!marker) continue;

      const close = tokens.slice(index + 1).find((token) =>
        token.type === "blockquote_close" && token.level === open.level);
      const body = inline.content.slice(marker[0].length);
      const rest = tokens.slice(index + 3, tokens.indexOf(close)).map((token) => token.content).join("\n");
      sections.validate({ kind: marker[1].toUpperCase(), body: body + rest }, "callout", "Markdown line " + (open.map[0] + 1));
      open.type = "callout_open";
      open.tag = close.tag = "div";
      open.attrSet("class", "callout");
      open.meta = { label: marker[1][0].toUpperCase() + marker[1].slice(1).toLowerCase() };
      inline.content = body;
      if (!inline.content) paragraph.hidden = tokens[index + 3].hidden = true;
    }
  });

  markdown.renderer.rules.callout_open = (tokens, index, options, env, renderer) =>
    `${renderer.renderToken(tokens, index, options)}<strong>${tokens[index].meta.label}</strong>\n`;
}

import { Parser } from "htmlparser2";

const references = new Set(["for", "aria-labelledby", "aria-describedby", "aria-controls"]);

// Each release can reuse local IDs like "added". Only edit real tags and
// attributes, preserving prose, example code and the original HTML quoting.
export function releaseBody(html, anchor) {
  const ids = new Set();
  const edits = [];
  const scoped = (id) => (ids.has(id) ? anchor + "-" + id : id);

  function heading(name, prefix) {
    if (!/^h[2-5]$/.test(name)) return;
    const start = parser.startIndex + prefix.length;
    edits.push({ start, end: start + name.length, render: () => "h" + (Number(name[1]) + 1) });
  }

  const parser = new Parser(
    {
      onopentagname(name) {
        heading(name, "<");
      },
      onclosetag(name, implied) {
        if (!implied) heading(name, "</");
      },
      onattribute(name, value) {
        if (!value) return;
        const fragment = name === "href" && value.startsWith("#");
        if (name === "id") ids.add(value);
        else if (!fragment && !references.has(name)) return;

        // Defer resolution until all IDs are known, including forward references.
        const raw = html.slice(parser.startIndex, parser.endIndex + 1);
        const start = parser.startIndex + raw.indexOf(value, raw.indexOf("=") + 1);
        const render = () => (fragment ? "#" + scoped(value.slice(1)) : value.replace(/\S+/g, scoped));
        edits.push({ start, end: start + value.length, render });
      },
    },
    { decodeEntities: false },
  );
  parser.end(html);

  let result = "";
  let cursor = 0;
  for (const { start, end, render } of edits) {
    result += html.slice(cursor, start) + render();
    cursor = end;
  }
  return result + html.slice(cursor);
}

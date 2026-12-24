import assert from "node:assert/strict";
import test from "node:test";
import collections from "../scripts/collections.cjs";
import { releaseBody } from "../lib/release-body.js";
const { entries } = collections;

function release(version, date) {
  return {
    inputPath: "release.md",
    data: { collectionKind: "releases", title: "Update", description: "A change", version, date },
  };
}

test("collection fields and calendar dates fail with the source path", () => {
  for (const date of [undefined, "2026-02-29", "2026-5-1"]) {
    assert.throws(() => entries([release("1.0.1", date)]), /release.md: date/);
  }
  assert.throws(() => entries([release("v1", "2026-05-01")]), /release.md: version/);
  const item = release("1.0.1", "2026-05-01");
  assert.throws(() => entries([item, item]), /duplicate version 1.0.1/);
  item.data.collectionKind = "posts";
  assert.throws(() => entries([item]), /release.md: author/);
});

test("releases sort by UTC date, then numeric version, without using file timestamps", () => {
  const records = entries([
    release("1.0.2", "2026-04-01"),
    release("1.0.10", new Date("2026-04-01T00:00:00Z")),
    release("1.1.0", "2026-05-01"),
  ]);
  assert.deepEqual(
    records.map(({ item }) => item.data.version),
    ["1.1.0", "1.0.10", "1.0.2"],
  );
  assert.equal(records[1].dateLabel, "1 April 2026");
  assert.deepEqual(
    records.map(({ anchor }) => anchor),
    ["version-1-1", "version-1-0-10", "version-1-0-2"],
  );
});

test("timeline scopes local references without rewriting prose or examples", () => {
  const html = `<h2 id='added'>Added</h2><a href='#added' aria-describedby="added note">Details</a>
<p>Use id="added" and href="#added" here.</p>`;
  assert.equal(
    releaseBody(html, "version-1-2"),
    `<h3 id='version-1-2-added'>Added</h3><a href='#version-1-2-added' aria-describedby="version-1-2-added note">Details</a>
<p>Use id="added" and href="#added" here.</p>`,
  );
});

test("timeline embeds scope headings, permalinks and code panels to a single release", () => {
  const html =
    '<h2 id="added">Added <a href="#added">Link</a></h2><pre id="code-panel-1">text</pre><a href="/guides/#added">Guide</a>';
  assert.equal(
    releaseBody(html, "version-1-2"),
    '<h3 id="version-1-2-added">Added <a href="#version-1-2-added">Link</a></h3><pre id="version-1-2-code-panel-1">text</pre><a href="/guides/#added">Guide</a>',
  );
});

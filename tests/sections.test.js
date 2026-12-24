import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import sections from "../scripts/sections.cjs";

test("the generated reference matches every installed section", () => {
  const { registry } = sections.load();
  const actual = readFileSync("docs/agents/sections.md", "utf8");
  assert.equal(actual, sections.reference(registry));
  for (const entry of registry.sections) {
    assert.ok(actual.includes(entry.source), entry.id);
    if (entry.example) assert.ok(actual.includes(entry.example), entry.id);
  }
});

test("invalid definitions and missing sources fail before rendering", () => {
  const { registry } = sections.load();
  const first = registry.sections[0];
  function invalid(changes) {
    sections.load(undefined, {
      ...registry,
      sections: [{ ...first, ...changes }, ...registry.sections.slice(1)],
    });
  }
  assert.throws(() => invalid({ id: registry.sections[1].id }), /Duplicate section/);
  assert.throws(() => invalid({ source: "missing-template.njk" }), /missing source/);
  assert.throws(() => invalid({ required: { label: "bogus" } }), /unknown type/);
  assert.throws(() => invalid({ requried: {} }), /unknown property/);
  assert.throws(() => sections.validate({}, "missing-id", "page.njk"), /page.njk: unknown section/);
});

test("article front matter and timeline entries reject invalid data", () => {
  assert.throws(
    () =>
      sections.validate(
        { title: "Guide", eleventyNavigation: { key: "Guide", order: "first" } },
        "docs-page",
        "guide.md",
      ),
    /guide.md: docs-page.eleventyNavigation.order/,
  );
  const release = {
    id: "release",
    date: "2024-02-29",
    dateLabel: "29 February",
    title: "Update",
    version: "v1",
  };
  assert.equal(sections.validate(release, "timeline-entry"), release);
  assert.throws(
    () => sections.validate({ ...release, date: "2025-02-29" }, "timeline-entry"),
    /timeline-entry.date/,
  );
  assert.throws(() => sections.validate({ ...release, id: "bad id" }, "timeline-entry"), /timeline-entry.id/);
});

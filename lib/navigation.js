export function validateNavigation(pages) {
  const entries = new Map();
  for (const { data, inputPath } of pages) {
    const nav = data.eleventyNavigation;
    if (!nav) continue;
    if (typeof nav.key !== "string" || !nav.key.trim()) {
      throw new Error(`${inputPath}: missing navigation key`);
    }
    if (entries.has(nav.key)) {
      throw new Error(
        `${inputPath}: duplicate navigation key "${nav.key}" in ${entries.get(nav.key).inputPath}`,
      );
    }
    entries.set(nav.key, { parent: nav.parent, inputPath });
  }

  for (const [key, entry] of entries) {
    const visited = new Set([key]);
    let parent = entry.parent;
    while (parent) {
      if (!entries.has(parent)) {
        throw new Error(`${entry.inputPath}: missing navigation parent "${parent}"`);
      }
      if (visited.has(parent)) {
        throw new Error(`${entry.inputPath}: navigation cycle through "${parent}"`);
      }
      visited.add(parent);
      parent = entries.get(parent).parent;
    }
  }
}

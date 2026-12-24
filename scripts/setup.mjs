import { prepareMinimal } from "./sections.cjs";
import { cpSync, mkdirSync, readFileSync, realpathSync, writeFileSync, lstatSync } from "node:fs";
import { basename, dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const [raw, mode, output, ...extra] = process.argv.slice(2);
const name = raw?.trim() || "";
const slug = name
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");
if (
  !slug ||
  slug.length > 214 ||
  !/^[\p{L}\p{M}\p{N} &.'’_-]+$/u.test(name) ||
  !["--minimal", "--showcase"].includes(mode) ||
  output === "" ||
  extra.length
) {
  console.error('Usage: bash setup.sh "My Project" --minimal|--showcase [new-directory]');
  console.error("Include ASCII letters or digits for the package name. Use plain text without markup.");
  process.exit(1);
}

const root = fileURLToPath(new URL("..", import.meta.url));
const requested = resolve(output ?? join(root, "..", slug));
const target = join(realpathSync(dirname(requested)), basename(requested));
if ((target + sep).startsWith(root)) throw new Error("Choose a new directory outside the template.");
// Exclusive creation protects existing projects, including empty folders and symlinks.
mkdirSync(target);
const minimal = mode === "--minimal";
function copy(path, dest = path) {
  cpSync(join(root, path), join(target, dest), {
    recursive: true,
    filter(file) {
      const leaf = basename(file);
      if (minimal && leaf === "setup.mjs") return false;
      return (
        !lstatSync(file).isSymbolicLink() &&
        leaf !== "node_modules" &&
        !leaf.startsWith(".env") &&
        leaf !== ".DS_Store" &&
        leaf !== ".git" &&
        leaf !== ".npmrc" &&
        leaf !== "tailwind.css" &&
        leaf !== "optional"
      );
    },
  });
}
function read(file) {
  return JSON.parse(readFileSync(join(target, file), "utf8"));
}
function save(file, data) {
  writeFileSync(join(target, file), JSON.stringify(data, null, 2) + "\n");
}

const shared = [
  "package.json",
  "package-lock.json",
  "LICENSE",
  ".gitignore",
  ".nvmrc",
  "scripts",
  "eleventy.config.js",
  "lib",
  "vercel.json",
];
const sources = minimal
  ? [
      "docs/agents/troubleshooting.md",
      "docs/agents/extensions.md",
      "docs/agents/collections.md",
      "src/_data",
      "src/_includes",
      "src/assets/css",
      "src/assets/fonts",
      "src/assets/app.js",
      "src/assets/reading.js",
      "src/assets/code-blocks.js",
      "src/pages/assets",
      "src/pages/search-index.11ty.js",
      "src/pages/sitemap.11ty.js",
      "src/pages/robots.11ty.js",
      "src/pages/docs/docs.11tydata.js",
      "tests/code-blocks.test.js",
      "tests/extensions.test.js",
      "tests/collections.test.js",
      "tests/documented-commands.test.js",
      "tests/links.test.js",
      "tests/sections.test.js",
      "tests/markdown-callouts.test.js",
      "tests/navigation.test.js",
      "tests/relative-urls.test.js",
      "tests/search-index.test.js",
      "tests/template-data.test.js",
    ]
  : ["README.md", "AGENTS.md", "CLAUDE.md", "src", "docs", "setup.sh", "scaffold", "tests"];
for (const file of [...shared, ...sources]) copy(file);
if (minimal) {
  copy("scaffold/minimal", ".");
  copy("scaffold/minimal/AGENTS.md", "CLAUDE.md");
}

if (minimal) prepareMinimal(target);

const pkg = read("package.json");
const lock = read("package-lock.json");
pkg.name = lock.name = lock.packages[""].name = slug;
pkg.description = name;
pkg.aceitMode = mode.slice(2);
const site = read("src/_data/site.json");
site.name = name;
site.brand = name;
if (minimal) {
  site.description = "Project documentation";
  site.socialImage = site.socialImageAlt = site.externalUrl = site.externalLabel = "";
}
save("src/_data/site.json", site);
save("package.json", pkg);
save("package-lock.json", lock);
console.log("Created " + pkg.aceitMode + " project in " + target);
console.log("In that directory, run npm ci, then npm run check.");

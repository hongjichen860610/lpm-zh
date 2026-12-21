const fs = require("node:fs");
const path = require("node:path");
const { parseSync, visitorKeys } = require("oxc-parser");

const root = path.resolve(__dirname, "../src");
const attributes = /^(title|label|aria-label|ariaLabel|placeholder|description|hint|tooltip|confirmLabel|cancelLabel|subtitle|alt|message|caption|emptyText)$/;
const files = fs.readdirSync(root, { recursive: true })
  .map(file => file.replaceAll("\\", "/"))
  .filter(file => file.endsWith(".tsx") && !/\.(test|spec|stories)\.|^(demo|test|__tests__)\//.test(file));
const rows = [];
for (const file of files) {
  const source = fs.readFileSync(path.join(root, file), "utf8");
  const { program, errors } = parseSync(file, source);
  if (errors.length) throw Error(file + ": " + errors[0].message);
  function visit(node) {
    if (!node) return;
    const value = node.type === "JSXText" ? node.value :
      node.type === "JSXAttribute" && attributes.test(node.name.name) ? node.value?.value : null;
    if (typeof value === "string" && /[a-z]{2}/i.test(value)) {
      const line = source.slice(0, node.start).split("\n").length;
      rows.push({ file, line, text: value.trim().replace(/\s+/g, " ") });
    }
    for (const key of visitorKeys[node.type] ?? []) {
      const child = node[key];
      if (Array.isArray(child)) child.forEach(visit);
      else visit(child);
    }
  }
  visit(program);
}
if (process.argv.includes("--json")) console.log(JSON.stringify(rows, null, 2));
else {
  console.log({ scanned: files.length, files: new Set(rows.map(r => r.file)).size,
    candidates: rows.length, distinct: new Set(rows.map(r => r.text)).size });
  const byFile = Object.groupBy(rows, r => r.file);
  for (const [file, hits] of Object.entries(byFile).sort((a, b) => b[1].length - a[1].length).slice(0, 15)) {
    console.log(hits.length, file);
  }
}

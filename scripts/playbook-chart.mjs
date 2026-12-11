// Regenerates docs/playbook.svg: playbook entries per topic (a single-series bar chart, dataviz skill style).
//   node scripts/playbook-chart.mjs
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "skills", "playbook", "references");
const stacks = join(root, "skills", "stacks");
const skip = new Set(["Entries", "Method checklist", "Starting checklist"]);
// Entries are the headings under "## Entries" when a file has one (guides keep setup sections above it), else every heading.
const count = (t) => {
  const i = t.search(/^## Entries$/m);
  return [...(i >= 0 ? t.slice(i) : t).matchAll(/^## (.+)$/gm)].filter((m) => !skip.has(m[1].trim())).length;
};
const rows = [];
for (const f of readdirSync(dir)) {
  if (["index.md", "entry-template.md"].includes(f)) continue;
  const t = readFileSync(join(dir, f), "utf8").replace(/\r\n/g, "\n");
  rows.push({ name: t.match(/^# (.+)$/m)[1], n: count(t) });
}
for (const s of readdirSync(stacks, { withFileTypes: true })) {
  const f = join(stacks, s.name, "guide.md");
  if (!s.isDirectory() || !existsSync(f)) continue;
  const t = readFileSync(f, "utf8").replace(/\r\n/g, "\n");
  rows.push({ name: `${t.match(/^# (.+)$/m)[1]} stack`, n: count(t) });
}
rows.sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
const W = 1200, left = 250, right = 80, top = 86, step = 40, bar = 20, base = "#11111b";
const H = top + rows.length * step + 28;
const max = Math.max(...rows.map((r) => r.n));
const scale = (W - left - right) / max;
const total = rows.reduce((s, r) => s + r.n, 0);
let g = "";
rows.forEach((r, i) => {
  const y = top + i * step, w = Math.max(r.n * scale, 8), x = left;
  // 4px rounded data end (right), square at the baseline (left)
  const d = `M${x} ${y} H${x + w - 4} a4 4 0 0 1 4 4 V${y + bar - 4} a4 4 0 0 1 -4 4 H${x} Z`;
  g += `<g><title>${r.name}: ${r.n} entries</title><rect x="0" y="${y - 10}" width="${W}" height="${step}" fill="transparent"/>` +
    `<text x="${left - 16}" y="${y + 15}" text-anchor="end" font-size="15" fill="#cdd6f4">${r.name}</text>` +
    `<path d="${d}" fill="#cba6f7"/>` +
    `<text x="${x + w + 10}" y="${y + 15}" font-size="15" font-weight="600" fill="#cdd6f4">${r.n}</text></g>\n`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Learnings per playbook topic and stack guide, ${total} in total. ${rows.map((r) => `${r.name} ${r.n}`).join(", ")}.">
  <style>text{font-family:system-ui,Segoe UI,Helvetica,Arial,sans-serif}</style>
  <rect width="${W}" height="${H}" rx="20" fill="${base}"/>
  <text x="32" y="40" font-size="15" font-weight="600" fill="#a6adc8">PLAYBOOK</text>
  <text x="32" y="64" font-size="22" font-weight="700" fill="#cdd6f4">${total} learnings across ${rows.length} topics and stacks</text>
  <line x1="${left}" y1="${top - 10}" x2="${left}" y2="${H - 28 + 10}" stroke="#313244" stroke-width="1"/>
${g}</svg>
`;
writeFileSync(join(root, "docs", "playbook.svg"), svg);
console.log(rows.map((r) => `${r.name} ${r.n}`).join("\n"), total);

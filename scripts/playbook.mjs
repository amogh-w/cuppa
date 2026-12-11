// The write side of the playbook: any project's Claude session adds a learning to the plugin's source repo
// (`learn`), then bumps the plugin version (`release`) so other projects can pull the update.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const norm = (s) => s.replace(/\r\n/g, "\n");

export const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** The plugin root is a source checkout (has .git), not the managed copy under ~/.claude/plugins/cache. */
export function isSourceRepo(root) {
  return existsSync(join(root, ".git"));
}

/** The words that would identify a project in an entry: its id, name, folder name and path. Short ids (under 4
 *  characters) are skipped, since they match ordinary words. */
export function projectTerms(projects) {
  const terms = new Set();
  for (const p of projects) {
    for (const t of [p.id, p.name, p.root && p.root.split(/[\\/]/).filter(Boolean).pop()]) if (t && t.trim().length >= 4) terms.add(t.trim());
    if (p.root) terms.add(p.root.replace(/\\/g, "/"));
  }
  return [...terms];
}

/** The first term that appears in the text as a whole word (or, for a path, anywhere), ignoring case. */
export function mentions(text, terms) {
  const t = text.replace(/\\/g, "/").toLowerCase();
  const esc = (x) => x.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return terms.find((x) => (x.includes("/") ? t.includes(x.toLowerCase()) : new RegExp(`(^|[^a-z0-9])${esc(x)}([^a-z0-9]|$)`).test(t)));
}

/** Add an entry, newest first, to a playbook topic (`topic`) or to a stack's guide (`stack`). Creates a new topic
 *  (and its index row) when it does not exist yet. Returns { file, created }. Throws on a missing field, a duplicate
 *  title, an unknown stack, a new topic without `about`, or a mention of one of the `avoid` terms (project names). */
export function addEntry(root, { topic, stack, title, found, detail, use, about, avoid = [] }) {
  if ((!topic && !stack) || (topic && stack) || !title || !detail) throw new Error("learn needs a title, a detail and either a topic or a stack");
  // Learnings are shared through git; the projects they came from stay on this machine.
  const hit = mentions([title, found, detail, use, about].filter(Boolean).join("\n"), avoid);
  if (hit) throw new Error(`the entry mentions "${hit}", one of your projects: write it as a general fact without project names or paths`);
  let file, name, created = false, text;
  if (stack) {
    name = slug(stack);
    file = join(root, "skills", "stacks", name, "guide.md");
    if (!existsSync(file)) throw new Error(`no stack "${stack}": stacks are the folders in skills/stacks with a guide.md`);
    text = norm(readFileSync(file, "utf8"));
  } else {
    const dir = join(root, "skills", "playbook", "references");
    name = slug(topic);
    if (!name) throw new Error(`bad topic name: ${topic}`);
    file = join(dir, `${name}.md`);
    created = !existsSync(file);
    if (created) {
      if (!about) throw new Error(`"${name}" is a new topic: add --about "<one line for the index>"`);
      mkdirSync(dir, { recursive: true });
      text = `# ${topic.trim()}\n\n${about.trim()}. Entries use \`entry-template.md\`, newest first.\n\n## Entries\n`;
      const indexFile = join(dir, "index.md");
      const index = norm(readFileSync(indexFile, "utf8"));
      const row = `| ${topic.trim()} | \`${name}.md\` | ${about.trim()} |`;
      const lines = index.split("\n");
      // Insert after the last table row that links to a topic file in this folder (before the pointer rows to other skills).
      let at = -1;
      lines.forEach((l, i) => { if (/^\| .* \| `[a-z0-9-]+\.md` \|/.test(l)) at = i; });
      lines.splice(at < 0 ? lines.length : at + 1, 0, row);
      writeFileSync(indexFile, lines.join("\n"));
    } else {
      text = norm(readFileSync(file, "utf8"));
    }
  }
  if (text.toLowerCase().includes(`## ${title.trim().toLowerCase()}\n`)) {
    throw new Error(`an entry titled "${title}" already exists in ${stack ? `the ${name} guide` : `${name}.md`}: edit it instead`);
  }
  const entry =
    `## ${title.trim()}\n\n` +
    (found ? `- **Found by:** ${found.trim()}\n` : "") +
    `- **Detail:** ${detail.trim()}\n` +
    (use ? `- **Use it when:** ${use.trim()}\n` : "") +
    `\n`;
  const marker = "## Entries\n";
  let i = text.indexOf(marker);
  if (i >= 0) {
    i += marker.length;
    text = `${text.slice(0, i)}\n${entry}${text.slice(i).replace(/^\n+/, "")}`;
  } else {
    const m = text.match(/^## /m);
    i = m ? m.index : text.length;
    text = `${text.slice(0, i)}${entry}${text.slice(i)}`;
  }
  writeFileSync(file, text);
  return { file, created };
}

/** Bump the plugin version (patch by default) so `/plugin update` sees the change. Returns { from, to }. */
export function bumpVersion(root, part = "patch") {
  const file = join(root, ".claude-plugin", "plugin.json");
  const raw = readFileSync(file, "utf8");
  const m = raw.match(/"version"\s*:\s*"(\d+)\.(\d+)\.(\d+)"/);
  if (!m) throw new Error("no semantic version found in .claude-plugin/plugin.json");
  let [maj, min, pat] = m.slice(1).map(Number);
  if (part === "major") { maj++; min = 0; pat = 0; }
  else if (part === "minor") { min++; pat = 0; }
  else if (part === "patch") pat++;
  else throw new Error(`unknown part: ${part} (use patch, minor or major)`);
  const to = `${maj}.${min}.${pat}`;
  writeFileSync(file, raw.replace(m[0], `"version": "${to}"`));
  return { from: `${m[1]}.${m[2]}.${m[3]}`, to };
}

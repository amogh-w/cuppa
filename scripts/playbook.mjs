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

/** Add an entry to a topic file, newest first. Creates the topic (and its index row) when it is new.
 *  Returns { file, created }. Throws on a missing field, a duplicate title, or a new topic without `about`. */
export function addEntry(root, { topic, title, found, detail, use, about }) {
  if (!topic || !title || !detail) throw new Error("learn needs a topic, a title and a detail");
  const dir = join(root, "skills", "playbook", "references");
  const name = slug(topic);
  if (!name) throw new Error(`bad topic name: ${topic}`);
  const file = join(dir, `${name}.md`);
  const created = !existsSync(file);
  let text;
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
  if (text.toLowerCase().includes(`## ${title.trim().toLowerCase()}\n`)) {
    throw new Error(`an entry titled "${title}" already exists in ${name}.md: edit it instead`);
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

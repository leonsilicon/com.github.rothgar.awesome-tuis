export interface Project {
  name: string;
  url: string;
  subgroup?: string;
}

export interface Group {
  name: string;
  projects: Project[];
}

function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function projectId(group: string, project: Project): string {
  const subgroup = project.subgroup === "C++" ? "cpp" : project.subgroup;
  return [group, subgroup, project.name].flatMap((part) => (part ? slug(part) : [])).join("/");
}

/** The README lists projects inside category disclosure blocks. Secondary links are documentation. */
export function parseAwesomeTuis(readme: string): Group[] {
  const groups: Group[] = [];
  let group: Group | undefined;
  let subgroup: string | undefined;
  const ids = new Set<string>();
  for (const line of readme.split(/\r?\n/)) {
    const heading = line.match(/^<details open><summary><h2>(.+)<\/h2><\/summary>$/)?.[1];
    if (heading) {
      group = { name: heading, projects: [] };
      groups.push(group);
      subgroup = undefined;
      continue;
    }
    if (line === "</details>") group = undefined;
    if (!group) continue;
    subgroup = line.match(/^<h3>(.+)<\/h3>$/)?.[1] ?? subgroup;
    if (!/^\s*[-*+] /.test(line)) continue;
    const [, name, url] = line.match(/^[-*+] \[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/) ?? [];
    if (!name || !url) throw new Error(`Unrecognized project in ${group.name}: ${line}`);
    new URL(url);
    const project = { name, url, ...(subgroup ? { subgroup } : {}) };
    const id = projectId(group.name, project);
    if (!slug(name) || ids.has(id)) throw new Error(`Duplicate or invalid project ID: ${id}`);
    ids.add(id);
    group.projects.push(project);
  }
  if (!groups.length || groups.some(({ projects }) => !projects.length)) {
    throw new Error("The Awesome TUIs README structure changed");
  }
  return groups;
}

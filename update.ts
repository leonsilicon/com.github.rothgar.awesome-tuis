#!/usr/bin/env bun
// Regenerates awesome-tuis.json from an upstream rothgar/awesome-tuis revision.
// Usage: bun update.ts <40-character upstream commit SHA>
import { join } from "node:path";
import { parseAwesomeTuis } from "./parse.ts";

const revision = Bun.argv[2];
if (!revision || !/^[a-f0-9]{40}$/.test(revision)) {
  throw new Error("Usage: bun update.ts <40-character upstream commit SHA>");
}
const raw = `https://raw.githubusercontent.com/rothgar/awesome-tuis/${revision}/README.md`;
const response = await fetch(raw);
if (!response.ok) throw new Error(`Could not fetch Awesome TUIs (${response.status})`);
const groups = parseAwesomeTuis(await response.text());
const path = join(import.meta.dirname, "awesome-tuis.json");
await Bun.write(path, `${JSON.stringify({ revision, groups }, null, 2)}\n`);
console.log(
  `${groups.reduce((total, group) => total + group.projects.length, 0)} listings at ${revision}`,
);

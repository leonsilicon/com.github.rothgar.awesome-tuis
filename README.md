# @leonsilicon/com.github.rothgar.awesome-tuis

`awesome-tuis.json` records the names, categories and primary links from a pinned revision of
[rothgar/awesome-tuis](https://github.com/rothgar/awesome-tuis). The npm package publishes just
that snapshot, the parser that produces it, and the script that regenerates it, so the result is
reproducible from the upstream README.

The upstream collection includes both applications and projects that provide libraries or
examples. Entries listed in multiple categories keep their original listings.

## Usage

```sh
bun install @leonsilicon/com.github.rothgar.awesome-tuis
```

```ts
import awesomeTuis from "@leonsilicon/com.github.rothgar.awesome-tuis";
import { projectId } from "@leonsilicon/com.github.rothgar.awesome-tuis/parse";

for (const group of awesomeTuis.groups) {
  for (const project of group.projects) {
    console.log(projectId(group.name, project), project.url);
  }
}
```

`projectId(group.name, project)` builds the stable `category[/subgroup]/name` identifier, with the
language subgroup for Libraries and `C++` shortened to `cpp`.

## Regenerating the snapshot

```sh
bun install
bun update.ts <40-character-upstream-commit-sha>
bun test && bun run check
```

Review the `awesome-tuis.json` diff (the parser rejects unrecognized listings and ambiguous IDs),
bump the package version, commit, and run `npm publish`.

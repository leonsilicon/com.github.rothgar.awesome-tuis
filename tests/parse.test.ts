import { expect, test } from "bun:test";
import { parseAwesomeTuis, projectId } from "../parse.ts";
import snapshot from "../awesome-tuis.json" with { type: "json" };

test("keeps the upstream listings and stable, distinct test IDs", () => {
  expect(snapshot.revision).toMatch(/^[a-f0-9]{40}$/);
  expect(snapshot.groups).toHaveLength(14);
  expect(snapshot.groups.flatMap(({ projects }) => projects)).toHaveLength(747);
  expect(
    new Set(snapshot.groups.flatMap(({ projects }) => projects.map(({ name }) => name))).size,
  ).toBeLessThan(747);
  const flattened = snapshot.groups.flatMap(({ name, projects }) =>
    projects.map((project) => ({ ...project, id: projectId(name, project) })),
  );
  expect(new Set(flattened.map(({ id }) => id)).size).toBe(flattened.length);
  expect(flattened.filter(({ name }) => name === "blessed").map(({ id }) => id)).toEqual([
    "libraries/python/blessed",
    "libraries/other/blessed",
  ]);
});

test("imports primary project links without introductory or documentation links", () => {
  const readme = `- [Table of contents](#contents)
<details open><summary><h2>Libraries</h2></summary>
<h3>Rust</h3>
- [Toolkit](https://example.invalid/toolkit) See its [documentation](https://example.invalid/docs).
</details>`;
  const groups = parseAwesomeTuis(readme);
  expect(groups).toEqual([
    {
      name: "Libraries",
      projects: [{ name: "Toolkit", url: "https://example.invalid/toolkit", subgroup: "Rust" }],
    },
  ]);
  expect(
    projectId("Libraries", {
      name: "Toolkit",
      url: "https://example.invalid/toolkit",
      subgroup: "Rust",
    }),
  ).toBe("libraries/rust/toolkit");
  expect(() => parseAwesomeTuis(readme.replace("- [Toolkit]", "- *[Toolkit]"))).toThrow(
    "Unrecognized project",
  );
  expect(() =>
    parseAwesomeTuis(
      readme.replace("</details>", "- [Toolkit](https://example.invalid/duplicate)\n</details>"),
    ),
  ).toThrow("Duplicate or invalid project ID");
});

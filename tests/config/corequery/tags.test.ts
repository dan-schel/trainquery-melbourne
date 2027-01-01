import { describe, expect, it } from "vitest";
import { lines } from "../../../src/config/corequery/lines/index.js";
import { stops } from "../../../src/config/corequery/stops/index.js";
import {
  requireTagName,
  type TagType,
} from "../../../src/utils/get-tag-name.js";

describe("line tags", () => {
  it("matches the snapshot", () => {
    let output = "";

    for (const line of sortedByName(lines)) {
      const names = getSortedNames(line.tags, "line");
      output += `${line.name} (#${line.id}): ${names.join(", ")}\n`;
    }

    expect(`\n${output}`).toMatchSnapshot();
  });
});

describe("stop tags", () => {
  it("matches the snapshot", () => {
    let output = "";

    for (const stop of sortedByName(stops)) {
      const names = getSortedNames(stop.tags, "stop");
      output += `${stop.name} (#${stop.id}): ${names.join(", ")}\n`;
    }

    expect(`\n${output}`).toMatchSnapshot();
  });
});

function getSortedNames(tags: readonly number[], tagType: TagType): string[] {
  return tags.map((tag) => requireTagName(tag, tagType)).sort();
}

function sortedByName<T extends { name: string }>(items: Iterable<T>): T[] {
  return [...items].sort((a, b) => a.name.localeCompare(b.name));
}

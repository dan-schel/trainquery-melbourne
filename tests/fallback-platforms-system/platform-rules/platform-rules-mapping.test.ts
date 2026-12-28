import { describe, expect, it } from "vitest";
import { itsOk, parseIntThrow } from "@dan-schel/js-utils";
import { stops } from "../../../src/config/corequery/stops/index.js";
import { platformRulesMapping } from "../../../src/fallback-platforms-system/platform-rules/platform-rules-mapping.js";
import { expectedSortedSourceCode } from "../../config/support/expect-sorted-source-code.js";

describe("platformRulesMapping", () => {
  it("has a mapping for every station", () => {
    const mappedStopIds = Object.keys(platformRulesMapping)
      .map(parseIntThrow)
      .sort((a, b) => a - b);

    const configuredStopIds = stops
      .map((stop) => stop.id)
      .sort((a, b) => a - b);

    expect(mappedStopIds).toEqual(configuredStopIds);
  });

  it("are listed alphabetically", async () => {
    await expectedSortedSourceCode(
      "src/fallback-platforms-system/platform-rules/platform-rules-mapping.ts",
      /^\s*\[stop\.([A-Z_]+)\]:/,
      (match) => itsOk(match[1]),
    );
  });
});

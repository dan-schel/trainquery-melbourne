import { readFile } from "node:fs/promises";
import { assert, describe, it } from "vitest";
import { itsOk } from "@dan-schel/js-utils";
import { stops } from "../../src/config/corequery/stops/index.js";
import * as stopId from "../../src/config/corequery/stops/stop-ids.js";
import {
  simpleTwoPlatformsRule,
  unknownPlatformsRule,
} from "../../src/fallback-platforms-system/platform-rules/rules.js";
import { platformRulesMapping } from "../../src/fallback-platforms-system/platform-rules/platform-rules-mapping.js";
import { expectedSortedSourceCode } from "../config/support/expect-sorted-source-code.js";

describe("fallback platform rules", () => {
  it("maps exactly the configured stops", () => {
    const mappedStopIds = Object.keys(platformRulesMapping).map(Number);
    const configuredStopIds = stops.map((stop) => stop.id);

    assert.deepEqual(
      mappedStopIds.sort((a, b) => a - b),
      configuredStopIds.sort((a, b) => a - b),
    );
  });

  it("lists stops alphabetically", async () => {
    await expectedSortedSourceCode(
      "src/fallback-platforms-system/platform-rules/platform-rules-mapping.ts",
      /^\s*\[stop\.([A-Z_]+)\]:/,
      (match) => itsOk(match[1]),
    );
  });
});

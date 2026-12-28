import { describe, expect, it } from "vitest";
import { getStopsUsingRule } from "./utils.js";
import { stops } from "../../../../src/config/corequery/stops/index.js";
import { unknownPlatformsRule } from "../../../../src/fallback-platforms-system/platform-rules/rules/unknown-platforms.js";

const stopsUsingRule = getStopsUsingRule(unknownPlatformsRule);

describe("unknownPlatformsRule", () => {
  it("is not assigned to any stop with only a single platform", () => {
    // At first glance this seems to duplicate the test in
    // `single-platform.test.ts`, but that test checks exactly that the stop
    // has only a "Platform 1", whereas this is testing for any stop with a
    // single platform, regardless of platform ID.

    const stopsWithSinglePlatform = stops
      .filter((s) => s.positions.length === 1)
      .map((s) => s.id)
      .sort((a, b) => a - b);

    const misconfiguredStops = stopsUsingRule.filter((s) =>
      stopsWithSinglePlatform.includes(s),
    );

    expect(misconfiguredStops).toEqual([]);
  });
});

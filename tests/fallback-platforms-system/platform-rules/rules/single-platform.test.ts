import { describe, expect, it } from "vitest";
import { arraysMatch } from "@dan-schel/js-utils";
import { getStopsUsingRule } from "./utils.js";
import { stops } from "../../../../src/config/corequery/stops/index.js";
import * as position from "../../../../src/config/corequery/stops/stop-position-ids.js";
import { singlePlatformRule } from "../../../../src/fallback-platforms-system/platform-rules/rules/single-platform.js";

const stopsUsingRule = getStopsUsingRule(singlePlatformRule);

describe("singlePlatformRule", () => {
  it("is assigned to a stop if and only if it has a single platform, platform 1", () => {
    const stopsWithSinglePlatform = stops
      .filter((s) =>
        arraysMatch(
          s.positions.map((p) => p.stopPositionId),
          [position.PLATFORM_1],
        ),
      )
      .map((s) => s.id)
      .sort((a, b) => a - b);

    expect(stopsUsingRule).toEqual(stopsWithSinglePlatform);
  });
});

import { arraysMatch } from "@dan-schel/js-utils";
import { describe, expect, it } from "vitest";
import {
  assertEveryPlatformCovered,
  assertEveryRouteCovered,
  getStopsUsingRule,
} from "./utils.js";
import { stops } from "../../../src/config/corequery/stops/index.js";
import {
  caulfieldToHawksburnPlatformsMapping,
  caulfieldToHawksburnPlatformsRule,
  cityLoopPlatformsMapping,
  cityLoopPlatformsRule,
  footscrayPlatformsMapping,
  footscrayPlatformsRule,
  metroTunnelPlatformsMapping,
  metroTunnelPlatformsRule,
  northMelbournePlatformsMapping,
  northMelbournePlatformsRule,
  simpleTwoPlatformsMapping,
  simpleTwoPlatformsRule,
  singlePlatformRule,
  singlePlatformRulePlatform2,
  sunshinePlatformsMapping,
  sunshinePlatformsRule,
  unknownPlatformsRule,
} from "../../../src/fallback-platforms-system/platform-rules/rules.js";
import * as line from "../../../src/config/corequery/lines/line-ids.js";
import * as stop from "../../../src/config/corequery/stops/stop-ids.js";
import * as position from "../../../src/config/corequery/stops/stop-position-ids.js";

describe("unknownPlatformsRule", () => {
  const stopsUsingRule = getStopsUsingRule(unknownPlatformsRule);

  it("is not assigned to any stop with only a single platform", () => {
    // At first glance this seems to duplicate the tests above for the single
    // platform rules, but those tests check exactly that the stop has only a
    // certain platform ID (e.g. "Platform 1"), whereas this is testing for any
    // stop with a single platform, regardless of platform ID.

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

describe("singlePlatformRule", () => {
  const stopsUsingRule = getStopsUsingRule(singlePlatformRule);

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

describe("singlePlatformRulePlatform2", () => {
  const stopsUsingRule = getStopsUsingRule(singlePlatformRulePlatform2);

  it("is assigned to a stop if and only if it has a single platform, platform 2", () => {
    const stopsWithSinglePlatform = stops
      .filter((s) =>
        arraysMatch(
          s.positions.map((p) => p.stopPositionId),
          [position.PLATFORM_2],
        ),
      )
      .map((s) => s.id)
      .sort((a, b) => a - b);

    expect(stopsUsingRule).toEqual(stopsWithSinglePlatform);
  });
});

describe.each([
  {
    name: "simpleTwoPlatformsRule",
    mapping: simpleTwoPlatformsMapping,
    rule: simpleTwoPlatformsRule,
  },
  {
    name: "cityLoopPlatformsRule",
    mapping: cityLoopPlatformsMapping,
    rule: cityLoopPlatformsRule,
  },
  {
    name: "metroTunnelPlatformsRule",
    mapping: metroTunnelPlatformsMapping,
    rule: metroTunnelPlatformsRule,
  },
  {
    name: "caulfieldToHawksburnPlatformsRule",
    mapping: caulfieldToHawksburnPlatformsMapping,
    rule: caulfieldToHawksburnPlatformsRule,
  },
  {
    name: "footscrayPlatformsRule",
    mapping: footscrayPlatformsMapping,
    rule: footscrayPlatformsRule,
  },
  {
    name: "northMelbournePlatformsRule",
    mapping: northMelbournePlatformsMapping,
    rule: northMelbournePlatformsRule,
    exemptions: {
      [line.BALLARAT]: [stop.NORTH_MELBOURNE],
      [line.BENDIGO]: [stop.NORTH_MELBOURNE],
      [line.GEELONG]: [stop.NORTH_MELBOURNE],
    },
  },
  {
    name: "sunshinePlatformsRule",
    mapping: sunshinePlatformsMapping,
    rule: sunshinePlatformsRule,
  },
])("$name", ({ mapping, rule, exemptions }) => {
  it("covers every route", () => {
    assertEveryRouteCovered({ mapping, rule, exemptions });
  });

  it("covers every platform", () => {
    assertEveryPlatformCovered(mapping, rule);
  });
});

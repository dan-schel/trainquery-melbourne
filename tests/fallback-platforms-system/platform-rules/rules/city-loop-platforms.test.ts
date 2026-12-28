import { assert, describe, expect, it } from "vitest";
import { lineRoutesMapping } from "../../../../src/config/gtfs/line-routes-mapping.js";
import {
  cityLoopPlatformsRule,
  platformMapping,
} from "../../../../src/fallback-platforms-system/platform-rules/rules/city-loop-platforms.js";
import { arraysMatch, parseIntThrow } from "@dan-schel/js-utils";
import { getStopsUsingRule } from "./utils.js";
import { stops } from "../../../../src/config/corequery/stops/index.js";
import * as position from "../../../../src/config/corequery/stops/stop-position-ids.js";

const stopsUsingRule = getStopsUsingRule(cityLoopPlatformsRule);

describe("cityLoopPlatformsRule", () => {
  describe("platformMapping", () => {
    it("maps every line with a route containing a city loop station", () => {
      // Use the line routes configured for `corequery-gtfs` to determine the
      // full possible list of lines which could use these stations.
      const linesThroughStations = Object.entries(lineRoutesMapping)
        .filter(([, routes]) =>
          routes.some((route) =>
            route.stops.some((s) => stopsUsingRule.includes(s.stopId)),
          ),
        )
        .map(([lineId]) => parseIntThrow(lineId))
        .sort((a, b) => a - b);

      // Then, ensure every one of those lines is mapped by the rule (and that
      // on extra ones are!).
      const mappedLines = Object.keys(platformMapping)
        .map((k) => parseIntThrow(k))
        .sort((a, b) => a - b);
      expect(mappedLines).toEqual(linesThroughStations);
    });
  });

  it("is only used on stations which have platforms 1, 2, 3, and 4", () => {
    const platforms = [
      position.PLATFORM_1,
      position.PLATFORM_2,
      position.PLATFORM_3,
      position.PLATFORM_4,
    ];

    stopsUsingRule.forEach((stopId) => {
      const stop = stops.find((s) => s.id === stopId);

      // We already check in `platform-rules-mapping.test.ts` that every mapped
      // stop actually exists, so no need to double that up here.
      if (stop == null) return;

      const positionIds = stop.positions.map((x) => x.stopPositionId);
      assert(
        arraysMatch(positionIds, platforms),
        `${stop.name} does not the expected platforms list: 1, 2, 3, and 4`,
      );
    });
  });
});

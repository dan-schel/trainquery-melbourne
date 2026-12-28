import { assert, describe, it } from "vitest";
import { arraysMatch } from "@dan-schel/js-utils";
import { getStopsUsingRule } from "./utils.js";
import { stops } from "../../../../src/config/corequery/stops/index.js";
import * as position from "../../../../src/config/corequery/stops/stop-position-ids.js";
import { metroTunnelPlatformsRule } from "../../../../src/fallback-platforms-system/platform-rules/rules/metro-tunnel-platforms.js";

const stopsUsingRule = getStopsUsingRule(metroTunnelPlatformsRule);

describe("metroTunnelPlatformsRule", () => {
  it("is only used on stations which have platforms 1 and 2", () => {
    const platforms = [position.PLATFORM_1, position.PLATFORM_2];

    stopsUsingRule.forEach((stopId) => {
      const stop = stops.find((s) => s.id === stopId);

      // We already check in `platform-rules-mapping.test.ts` that every mapped
      // stop actually exists, so no need to double that up here.
      if (stop == null) return;

      const positionIds = stop.positions.map((x) => x.stopPositionId);
      assert(
        arraysMatch(positionIds, platforms),
        `${stop.name} does not the expected platforms list: 1 and 2`,
      );
    });
  });
});

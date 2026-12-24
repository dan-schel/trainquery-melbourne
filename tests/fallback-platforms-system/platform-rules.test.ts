import { assert, describe, it } from "vitest";
import { itsOk } from "@dan-schel/js-utils";
import { stops } from "../../src/config/corequery/stops/index.js";
import { platformRulesMapping } from "../../src/fallback-platforms-system/platform-rules/platform-rules-mapping.js";
import { lineRoutesMapping } from "../../src/config/gtfs/line-routes-mapping.js";
import * as stop from "../../src/config/corequery/stops/stop-ids.js";
import { cityLoopStationPlatformsByLine } from "../../src/fallback-platforms-system/platform-rules/rules.js";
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

  it("maps every line through the city loop stations to a platform", () => {
    const loopStops = [stop.FLAGSTAFF, stop.MELBOURNE_CENTRAL, stop.PARLIAMENT];

    const unmapped = Object.entries(lineRoutesMapping)
      .filter(([, routes]) =>
        routes.some((route) =>
          route.stops.some((s) => loopStops.includes(s.stopId)),
        ),
      )
      .map(([lineId]) => Number(lineId))
      .filter((lineId) => cityLoopStationPlatformsByLine[lineId] == null);

    assert.deepEqual(unmapped, []);
  });
});

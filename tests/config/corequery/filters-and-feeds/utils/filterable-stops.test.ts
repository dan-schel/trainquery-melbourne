import { assert, describe, it } from "vitest";
import { filterableStops } from "../../../../../src/config/corequery/filters-and-feeds/utils/filterable-stops.js";
import { lines } from "../../../../../src/config/corequery/lines/index.js";
import { lineRoutesMapping } from "../../../../../src/config/gtfs/line-routes-mapping.js";
import { listifyAnd, unique } from "@dan-schel/js-utils";
import { getStopName } from "../../../../../src/utils/get-stop-name.js";
import { stops } from "../../../../../src/config/corequery/stops/index.js";
import * as line from "../../../../../src/config/corequery/lines/line-ids.js";
import * as stop from "../../../../../src/config/corequery/stops/stop-ids.js";

type ExceptionMapping = Readonly<Record<number, readonly number[]>>;

const missingStopExceptionsMapping: ExceptionMapping = {
  [line.CRANBOURNE]: [
    stop.FLINDERS_STREET,
    stop.SOUTHERN_CROSS,
    stop.FLAGSTAFF,
    stop.MELBOURNE_CENTRAL,
    stop.PARLIAMENT,
  ],
  [line.FLEMINGTON_RACECOURSE]: [
    stop.PARLIAMENT,
    stop.MELBOURNE_CENTRAL,
    stop.FLAGSTAFF,
    stop.KENSINGTON,
    stop.NEWMARKET,
  ],
  [line.PAKENHAM]: [
    stop.FLINDERS_STREET,
    stop.SOUTHERN_CROSS,
    stop.FLAGSTAFF,
    stop.MELBOURNE_CENTRAL,
    stop.PARLIAMENT,
  ],
};

const surplusStopExceptionsMapping: ExceptionMapping = {
  [line.CRANBOURNE]: [stop.ARDEN, stop.PARKVILLE, stop.STATE_LIBRARY],
  [line.GIPPSLAND]: [stop.EAST_PAKENHAM],
  [line.PAKENHAM]: [stop.ARDEN, stop.PARKVILLE, stop.STATE_LIBRARY],
  [line.SUNBURY]: [stop.ANZAC],
  [line.SANDRINGHAM]: [stop.SOUTHERN_CROSS],
};

describe("filterableStops", () => {
  it("matches the non-hidden stops on each line's routes, with exceptions", () => {
    for (const line of lines) {
      const routes = lineRoutesMapping[line.id] ?? [];
      const actual = filterableStops[line.id] ?? [];

      const expected = unique(
        routes.flatMap((r) =>
          r.stops.filter((s) => !s.hideUnlessServed).map((s) => s.stopId),
        ),
      );

      const missingStopExceptions = missingStopExceptionsMapping[line.id] ?? [];
      const surplusStopExceptions = surplusStopExceptionsMapping[line.id] ?? [];

      const surplus = actual.filter(
        (s) => !expected.includes(s) && !surplusStopExceptions.includes(s),
      );
      const missing = expected.filter(
        (s) => !actual.includes(s) && !missingStopExceptions.includes(s),
      );

      assert(
        surplus.length === 0,
        `The filterable stops list for ${line.name} unexpectedly contains: ${listifyAnd(surplus.map((x) => getStopName(x, stops) ?? `Stop #${x}`))}`,
      );
      assert(
        missing.length === 0,
        `The filterable stops list for ${line.name} is unexpectedly missing: ${listifyAnd(missing.map((x) => getStopName(x, stops) ?? `Stop #${x}`))}`,
      );
    }
  });
});

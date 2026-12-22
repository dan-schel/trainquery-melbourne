import { describe, expect, it } from "vitest";
import { filterableStops } from "../../../../../src/config/corequery/filters-and-feeds/utils/filterable-stops.js";
import { createLineFilter } from "../../../../../src/config/corequery/filters-and-feeds/utils/line-filters.js";
import { lines } from "../../../../../src/config/corequery/lines/index.js";
import { lineRoutesMapping } from "../../../../../src/config/gtfs/line-routes-mapping.js";
import * as line from "../../../../../src/config/corequery/lines/line-ids.js";
import * as stop from "../../../../../src/config/corequery/stops/stop-ids.js";

const addedStops: Readonly<Record<number, readonly number[]>> = {};
const removedStops: Readonly<Record<number, readonly number[]>> = {};

describe("filterableStops", () => {
  it("matches the non-hidden stops on each line's routes, with exceptions", () => {
    const lineIds = lines.map((x) => x.id).sort((a, b) => a - b);
    const mappingLineIds = Object.keys(filterableStops).map(Number);

    expect(mappingLineIds.sort((a, b) => a - b)).toEqual(lineIds);

    for (const line of lines) {
      const routes = lineRoutesMapping[line.id] ?? [];
      const removed = removedStops[line.id] ?? [];
      const expected = new Set([
        ...routes.flatMap((r) =>
          r.stops
            .filter((s) => !s.hideUnlessServed && !removed.includes(s.stopId))
            .map((s) => s.stopId),
        ),
        ...(addedStops[line.id] ?? []),
      ]);
      const actual = filterableStops[line.id] ?? [];

      expect(
        [...actual].sort((a, b) => a - b),
        `${line.name} line (#${line.id})`,
      ).toEqual([...expected].sort((a, b) => a - b));
    }
  });

  describe("createLineFilter", () => {
    it("lists matching lines for shared stops and omits single-line filters", () => {
      const shared = createLineFilter({
        stopId: stop.CAMBERWELL,
        lineResolution: "regular",
        forceSingleList: false,
      });
      const single = createLineFilter({
        stopId: stop.ALAMEIN,
        lineResolution: "regular",
        forceSingleList: false,
      });

      expect(shared?.items.map((x) => x.value)).toEqual([
        line.ALAMEIN.toFixed(),
        line.BELGRAVE.toFixed(),
        line.LILYDALE.toFixed(),
      ]);
      expect(single).toBeNull();
    });
  });
});

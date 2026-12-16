import type {
  StopDepartureFiltersConfig,
  StopFiltersAndFeedsConfig,
} from "corequery";
import type { CustomContext } from "../index.js";
import {
  createDirectionFeeds,
  createDirectionFilter,
} from "./utils/direction-filters.js";

export function createMetroTunnelStationsFiltersAndFeeds(
  stopId: number,
): StopFiltersAndFeedsConfig<CustomContext> {
  const filters: StopDepartureFiltersConfig<CustomContext> = {
    // TODO: Despite the direction filters, line filtering is still useful to
    // allow distinguishing Pakenham trains from Cranbourne ones. However, once
    // in the munnel, we should start considering the final destination of the
    // trains as the line. E.g. all westbound trains should be considered
    // "Sunbury" line, even at Anzac, which is before the official cutover.
    // Therefore we'll need to implement our own complex line filtering, rather
    // than using the automatic ones.
    //
    // ^ This will require an update to corequery and corequery-gtfs to make
    // same-seat transfer data available in the LightweightDeparture. I have a
    // "Loop Shenanigans" note on this problem (but the City Loop equivalent).
    lines: "off",

    positions: "all",

    customGroups: [
      createDirectionFilter({
        directions: "metro-tunnel",
        forceSingleList: true,
      }),
    ],
  };

  return {
    filters,
    defaultFeeds: createDirectionFeeds({ directions: "metro-tunnel" }),
  };
}

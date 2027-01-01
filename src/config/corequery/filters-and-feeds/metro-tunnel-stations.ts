import type {
  StopDepartureFiltersConfig,
  StopFiltersAndFeedsConfig,
} from "corequery";
import type { CustomContext } from "../index.js";
import {
  createDirectionFeeds,
  createDirectionFilter,
} from "./utils/direction-filters.js";
import { nonNull } from "@dan-schel/js-utils";
import { createLineFilter } from "./utils/line-filters.js";

export function createMetroTunnelStationsFiltersAndFeeds(
  stopId: number,
): StopFiltersAndFeedsConfig<CustomContext> {
  const filters: StopDepartureFiltersConfig<CustomContext> = {
    lines: "off",
    positions: "all",
    positionsForceSingleList: true,
    showPositionsUnreliableWarning: false,

    customGroups: [
      createLineFilter({
        stopId: stopId,
        lineResolution: "next-service-if-applicable",
        forceSingleList: true,
      }),
      createDirectionFilter({
        directions: "metro-tunnel",
        forceSingleList: true,
      }),
    ].filter(nonNull),
  };

  return {
    filters,
    defaultFeeds: createDirectionFeeds({ directions: "metro-tunnel" }),
  };
}

import {
  DepartureFilterExpression,
  type StopDefaultDepartureFeedConfig,
  type StopDepartureFiltersConfig,
  type StopFiltersAndFeedsConfig,
} from "corequery";
import type { CustomContext } from "../index.js";
import { nonNull } from "@dan-schel/js-utils";
import { createLineFilter } from "./utils/line-filters.js";

const allTrains: StopDefaultDepartureFeedConfig = {
  name: "All trains",
  desiredCount: 10,
  filter: DepartureFilterExpression.EMPTY,
};

export function createFlindersStreetFiltersAndFeeds(
  stopId: number,
): StopFiltersAndFeedsConfig<CustomContext> {
  const filters: StopDepartureFiltersConfig<CustomContext> = {
    lines: "off",
    positions: "all",
    positionsForceSingleList: true,
    showPositionsUnreliableWarning: true,

    customGroups: [
      createLineFilter({
        stopId: stopId,
        lineResolution: "regular",
        forceSingleList: true,
      }),
    ].filter(nonNull),
  };

  return {
    filters,
    defaultFeeds: [allTrains],
  };
}

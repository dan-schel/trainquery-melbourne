import {
  automaticLineFilterSortOrder,
  automaticPositionFilterKey,
  DepartureFilterExpression,
  DepartureFilterExpressionClause,
  type StopDefaultDepartureFeedConfig,
  type StopDepartureFiltersConfig,
  type StopFiltersAndFeedsConfig,
} from "corequery";
import type { CustomContext } from "../index.js";
import { directionFilterKey } from "./utils/direction-filters.js";
import { nonNull, parseIntThrow } from "@dan-schel/js-utils";
import { createLineFilter } from "./utils/line-filters.js";
import * as position from "../stops/stop-position-ids.js";
import { cityLoopDirectionFilterBuilder } from "./utils/city-loop-direction-filter-builder.js";
import { cityLoopDirections } from "./utils/city-loop-directions.js";
import { getStopName } from "../../../utils/get-stop-name.js";
import { stops } from "../stops/index.js";

const platform1: StopDefaultDepartureFeedConfig = {
  name: "Trains on platform 1",
  desiredCount: 3,
  filter: new DepartureFilterExpression([
    new DepartureFilterExpressionClause(automaticPositionFilterKey, [
      position.PLATFORM_1.toFixed(),
    ]),
  ]),
};

const platform2: StopDefaultDepartureFeedConfig = {
  name: "Trains on platform 2",
  desiredCount: 3,
  filter: new DepartureFilterExpression([
    new DepartureFilterExpressionClause(automaticPositionFilterKey, [
      position.PLATFORM_2.toFixed(),
    ]),
  ]),
};

const platform3: StopDefaultDepartureFeedConfig = {
  name: "Trains on platform 3",
  desiredCount: 3,
  filter: new DepartureFilterExpression([
    new DepartureFilterExpressionClause(automaticPositionFilterKey, [
      position.PLATFORM_3.toFixed(),
    ]),
  ]),
};

const platform4: StopDefaultDepartureFeedConfig = {
  name: "Trains on platform 4",
  desiredCount: 3,
  filter: new DepartureFilterExpression([
    new DepartureFilterExpressionClause(automaticPositionFilterKey, [
      position.PLATFORM_4.toFixed(),
    ]),
  ]),
};

export function createCityLoopStationsFiltersAndFeeds(
  stopId: number,
): StopFiltersAndFeedsConfig<CustomContext> {
  const filters: StopDepartureFiltersConfig<CustomContext> = {
    lines: "off",
    positions: "all",
    positionsForceSingleList: true,

    // TODO: In future, we'll configure `corequery-gtfs` (or more likely, an
    // adapter in-between?) to substitute platforms in for every service here
    // via deterministic (hardcoded) rules, so this could be set to false.
    showPositionsUnreliableWarning: true,

    customGroups: [
      createLineFilter({
        stopId: stopId,
        lineResolution: "next-service-if-applicable",
        forceSingleList: true,
      }),
      {
        key: directionFilterKey,
        name: "By direction",
        functionBuilder: cityLoopDirectionFilterBuilder,
        items: formDirectionItems(stopId),
        forceSingleList: true,

        // Below line, but above platform.
        sortOrder: automaticLineFilterSortOrder + 0.5,
      },
    ].filter(nonNull),
  };

  return {
    filters,
    defaultFeeds: [platform1, platform2, platform3, platform4],
  };
}

function formDirectionItems(stopId: number) {
  const entries = Object.entries(cityLoopDirections[stopId] ?? {});

  return entries.map(([key]) => {
    const directionStopId = parseIntThrow(key);
    const stopName = getStopName(directionStopId, stops);

    return {
      name: `Trains towards ${stopName}`,
      nameWithinGroup: `Towards ${stopName}`,
      value: directionStopId.toFixed(),
    };
  });
}

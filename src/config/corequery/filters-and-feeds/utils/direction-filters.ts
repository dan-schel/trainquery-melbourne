import {
  automaticLineFilterSortOrder,
  DepartureFilterExpression,
  DepartureFilterExpressionClause,
  SERVICE_TAG_FILTER_BUILDER,
  type CustomStopDepartureFilterConfig,
  type CustomStopDepartureFilterGroupConfig,
  type StopDefaultDepartureFeedConfig,
} from "corequery";
import * as serviceTag from "../../lines/service-tags.js";
import type { CustomContext } from "../../index.js";

const directionFilterKey = "direction";

const items = {
  "regular": [
    {
      name: "Citybound trains",
      nameWithinGroup: "Citybound",
      value: serviceTag.CITYBOUND.toFixed(),
    },
    {
      name: "Outbound trains",
      nameWithinGroup: "Outbound",
      value: serviceTag.OUTBOUND.toFixed(),
    },
  ],
  "metro-tunnel": [
    {
      name: "Eastbound trains",
      nameWithinGroup: "Eastbound",
      value: serviceTag.EASTBOUND.toFixed(),
    },
    {
      name: "Westbound trains",
      nameWithinGroup: "Westbound",
      value: serviceTag.WESTBOUND.toFixed(),
    },
  ],
  "city-loop": [
    {
      name: "Travelling clockwise",
      nameWithinGroup: "Clockwise",
      value: serviceTag.CITY_LOOP_CLOCKWISE.toFixed(),
    },
    {
      name: "Travelling anticlockwise",
      nameWithinGroup: "Anticlockwise",
      value: serviceTag.CITY_LOOP_ANTICLOCKWISE.toFixed(),
    },
  ],
} satisfies Record<string, CustomStopDepartureFilterConfig[]>;

type DirectionType = keyof typeof items;

export function createDirectionFilter({
  directions,
  forceSingleList,
}: {
  directions: DirectionType;
  forceSingleList: boolean;
}): CustomStopDepartureFilterGroupConfig<CustomContext> {
  return {
    key: directionFilterKey,
    name: "By direction",
    functionBuilder: SERVICE_TAG_FILTER_BUILDER,
    items: items[directions],
    forceSingleList: forceSingleList,

    // Below line, but above platform.
    sortOrder: automaticLineFilterSortOrder + 0.5,
  };
}

export function createDirectionFeeds({
  directions,
}: {
  directions: DirectionType;
}): StopDefaultDepartureFeedConfig[] {
  return items[directions].map((item) => ({
    name: item.name,
    desiredCount: 5,
    filter: new DepartureFilterExpression([
      new DepartureFilterExpressionClause(directionFilterKey, [item.value]),
    ]),
  }));
}

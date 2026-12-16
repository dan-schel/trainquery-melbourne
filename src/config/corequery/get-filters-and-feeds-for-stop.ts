import {
  automaticPositionFilterKey,
  DepartureFilterExpression,
  DepartureFilterExpressionClause,
  SERVICE_TAG_FILTER_BUILDER,
  type GetFiltersAndFeedsForStopConfig,
  type StopDefaultDepartureFeedConfig,
  type StopDepartureFiltersConfig,
} from "corequery";
import type { CustomContext } from "./index.js";
import * as serviceTag from "./lines/service-tags.js";
import * as lineTag from "./lines/line-tags.js";
import * as stop from "./stops/stop-ids.js";
import * as position from "./stops/stop-position-ids.js";
import * as stopTag from "./stops/stop-tags.js";
import { createMetroTunnelStationsFiltersAndFeeds } from "./filters-and-feeds/metro-tunnel-stations.js";
import { createRegularStationFiltersAndFeeds } from "./filters-and-feeds/regular-station.js";

export const getFiltersAndFeedsForStop: GetFiltersAndFeedsForStopConfig<
  CustomContext
> = (stopId, tags) => {
  // const filters: StopDepartureFiltersConfig<CustomContext> = {
  //   lines: "canonical",
  //   positions: "off",
  //   customGroups: [
  //     {
  //       key: "direction",
  //       name: "By direction",
  //       functionBuilder: SERVICE_TAG_FILTER_BUILDER,
  //       items: [
  //         {
  //           name: "Citybound trains",
  //           nameWithinGroup: "Citybound",
  //           value: serviceTag.CITYBOUND.toFixed(),
  //         },
  //         {
  //           name: "Outbound trains",
  //           nameWithinGroup: "Outbound",
  //           value: serviceTag.OUTBOUND.toFixed(),
  //         },
  //       ],
  //     },
  //   ],
  // };

  // if (stopId === stop.FLINDERS_STREET) {
  //   return {
  //     filters,
  //     defaultFeeds: [allTrains],
  //   };
  // }

  // if (stopId === stop.SOUTHERN_CROSS) {
  //   return {
  //     filters,
  //     defaultFeeds: [regional, suburban],
  //   };
  // }

  // if (tags.has(stopTag.CITY_LOOP_UNDERGROUND)) {
  //   return {
  //     filters,
  //     defaultFeeds: [platform1, platform2, platform3, platform4],
  //   };
  // }

  if (tags.has(stopTag.METRO_TUNNEL)) {
    return createMetroTunnelStationsFiltersAndFeeds(stopId);
  }

  return createRegularStationFiltersAndFeeds(stopId);
};

const citybound: StopDefaultDepartureFeedConfig = {
  name: "Citybound trains",
  desiredCount: 5,
  filter: simpleFilterExpression("direction", serviceTag.CITYBOUND),
};

const outbound: StopDefaultDepartureFeedConfig = {
  name: "Outbound trains",
  desiredCount: 5,
  filter: simpleFilterExpression("direction", serviceTag.OUTBOUND),
};

const regional: StopDefaultDepartureFeedConfig = {
  name: "Regional trains",
  desiredCount: 5,
  filter: simpleFilterExpression("service-type", lineTag.REGIONAL),
};

const suburban: StopDefaultDepartureFeedConfig = {
  name: "Suburban trains",
  desiredCount: 5,
  filter: simpleFilterExpression("service-type", lineTag.SUBURBAN),
};

const platform1: StopDefaultDepartureFeedConfig = {
  name: "Trains on platform 1",
  desiredCount: 3,
  filter: simpleFilterExpression(
    automaticPositionFilterKey,
    position.PLATFORM_1,
  ),
};

const platform2: StopDefaultDepartureFeedConfig = {
  name: "Trains on platform 2",
  desiredCount: 3,
  filter: simpleFilterExpression(
    automaticPositionFilterKey,
    position.PLATFORM_2,
  ),
};

const platform3: StopDefaultDepartureFeedConfig = {
  name: "Trains on platform 3",
  desiredCount: 3,
  filter: simpleFilterExpression(
    automaticPositionFilterKey,
    position.PLATFORM_3,
  ),
};

const platform4: StopDefaultDepartureFeedConfig = {
  name: "Trains on platform 4",
  desiredCount: 3,
  filter: simpleFilterExpression(
    automaticPositionFilterKey,
    position.PLATFORM_4,
  ),
};

const eastbound: StopDefaultDepartureFeedConfig = {
  name: "Eastbound trains",
  desiredCount: 5,
  filter: simpleFilterExpression("direction", serviceTag.EASTBOUND),
};

const westbound: StopDefaultDepartureFeedConfig = {
  name: "Westbound trains",
  desiredCount: 5,
  filter: simpleFilterExpression("direction", serviceTag.WESTBOUND),
};

const allTrains: StopDefaultDepartureFeedConfig = {
  name: "All trains",
  desiredCount: 10,
  filter: DepartureFilterExpression.EMPTY,
};

function simpleFilterExpression(key: string, tag: number) {
  return new DepartureFilterExpression([
    new DepartureFilterExpressionClause(key, [tag.toFixed()]),
  ]);
}

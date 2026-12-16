import {
  DepartureFilterExpression,
  DepartureFilterExpressionClause,
  type GetFiltersAndFeedsForStopConfig,
  type StopDefaultDepartureFeedConfig,
} from "corequery";
import type { CustomContext } from "./index.js";
import * as serviceTag from "./lines/service-tags.js";
import * as lineTag from "./lines/line-tags.js";
import * as stopTag from "./stops/stop-tags.js";
import { createMetroTunnelStationsFiltersAndFeeds } from "./filters-and-feeds/metro-tunnel-stations.js";
import { createRegularStationFiltersAndFeeds } from "./filters-and-feeds/regular-station.js";
import { createCityLoopStationsFiltersAndFeeds } from "./filters-and-feeds/city-loop-stations.js";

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

  if (tags.has(stopTag.CITY_LOOP_UNDERGROUND)) {
    return createCityLoopStationsFiltersAndFeeds(stopId);
  }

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

import { type GetFiltersAndFeedsForStopConfig } from "corequery";
import type { CustomContext } from "./index.js";
import * as stopTag from "./stops/stop-tags.js";
import * as stop from "./stops/stop-ids.js";
import { createMetroTunnelStationsFiltersAndFeeds } from "./filters-and-feeds/metro-tunnel-stations.js";
import { createRegularStationFiltersAndFeeds } from "./filters-and-feeds/regular-station.js";
import { createCityLoopStationsFiltersAndFeeds } from "./filters-and-feeds/city-loop-stations.js";
import { createSouthernCrossFiltersAndFeeds } from "./filters-and-feeds/southern-cross.js";
import { createFlindersStreetFiltersAndFeeds } from "./filters-and-feeds/flinders-street.js";

export const getFiltersAndFeedsForStop: GetFiltersAndFeedsForStopConfig<
  CustomContext
> = (stopId, tags) => {
  if (stopId === stop.FLINDERS_STREET) {
    return createFlindersStreetFiltersAndFeeds(stopId);
  }

  if (stopId === stop.SOUTHERN_CROSS) {
    return createSouthernCrossFiltersAndFeeds(stopId);
  }

  if (tags.has(stopTag.CITY_LOOP_UNDERGROUND)) {
    return createCityLoopStationsFiltersAndFeeds(stopId);
  }

  if (tags.has(stopTag.METRO_TUNNEL)) {
    return createMetroTunnelStationsFiltersAndFeeds(stopId);
  }

  return createRegularStationFiltersAndFeeds(stopId);
};

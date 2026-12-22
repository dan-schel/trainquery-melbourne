import {
  automaticPositionFilterKey,
  DepartureFilterExpression,
  DepartureFilterExpressionClause,
  type StopDefaultDepartureFeedConfig,
  type StopDepartureFiltersConfig,
  type StopFiltersAndFeedsConfig,
} from "corequery";
import type { CustomContext } from "../index.js";
import { createDirectionFilter } from "./utils/direction-filters.js";
import { nonNull } from "@dan-schel/js-utils";
import { createLineFilter } from "./utils/line-filters.js";
import * as position from "../stops/stop-position-ids.js";

// TODO: Because these are the default feeds, and platform data isn't
// guaranteed, re-implement these as custom "line group" filters, i.e. the
// filter for "Platform 1" really just filters "trains on the Mernda,
// Hurstbridge, or City Circle lines".
//
// To the point below, I suppose Pakenham and Cranbourne should be included
// under platform 2.
//
// ^^^ Actually, I think the adapter idea I have below is stronger, and solves
// the same problem (any train running through these stations without platform
// data will have one assigned via deterministic rules).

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
      createDirectionFilter({
        directions: "city-loop",
        forceSingleList: true,
      }),
    ].filter(nonNull),
  };

  return {
    filters,
    defaultFeeds: [platform1, platform2, platform3, platform4],
  };
}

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
      // TODO: Pakenham, Cranbourne, and Sunbury appear in this list. Should
      // they? Do we need a separate mechanism from GTFS routes to specify who
      // appears in what filter, or should these routes be modified?
      //
      // On having a new mechanism: We can't just take the canonical lines due
      // to the Flemington Racecourse and City Circle lines needing filters, but
      // not being canonical.
      //
      // It'd also make some sense to have Gippsland as an available filter for
      // East Pakenham station, but not for Cardinia Road, even though for GTFS
      // parsing, either is fair game (but equally special in that they
      // shouldn't appear as a passing movement unless present).
      //
      // Yet another reason is the TODO in the Munnel stations filters, which
      // have an issue in that they want to use `next-service-if-applicable`
      // line resolution, but it's ineffective because Anzac isn't on the
      // Sunbury line and vice-versa.
      //
      // On modifying the routes: What would we modify the Pakenham/Cranbourne
      // line to? Should it still appear as a filter option at South Yarra?
      // Richmond? Flinders Street? For the Sunbury line, genuinely we could
      // probably remove the City Loop option now. Looking at VicSig, the only
      // way a Sunbury line train can get to Flinders Street (or even North
      // Melbourne) is to:
      //
      //   (a) achieve enough momentum before Sunshine, divert onto the RRL at
      //       Sunshine (following the Bendigo line route), and roll all the way
      //       there.
      //
      //   (b) The above, but with diesel traction rather than pure momentum.
      //
      //   (c) Travel though the Munnel first, and then turn back at Hawksburn.
      //
      // Anyway, where was I...
      //
      // I think similar to other decisions I've made during TQv4's development,
      // we probably want a new list that's not coupled to anything else, for
      // ultimate flexibility, with a unit test to ensure consistency outside of
      // the listed examples.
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

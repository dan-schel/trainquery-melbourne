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
import { platformRulesMapping } from "../../../fallback-platforms-system/platform-rules/platform-rules-mapping.js";
import { unknownPlatformsRule } from "../../../fallback-platforms-system/platform-rules/rules.js";

export function createRegularStationFiltersAndFeeds(
  stopId: number,
): StopFiltersAndFeedsConfig<CustomContext> {
  const platformRule = platformRulesMapping[stopId];
  const showPositionsUnreliableWarning =
    platformRule == null || platformRule === unknownPlatformsRule;

  const filters: StopDepartureFiltersConfig<CustomContext> = {
    lines: "off",
    positions: "all",
    positionsForceSingleList: true,
    showPositionsUnreliableWarning,

    customGroups: [
      createLineFilter({
        stopId: stopId,
        lineResolution: "regular",
        forceSingleList: false,
      }),
      createDirectionFilter({
        directions: "regular",
        forceSingleList: true,
      }),
    ].filter(nonNull),
  };

  return {
    filters,
    defaultFeeds: createDirectionFeeds({ directions: "regular" }),
  };
}

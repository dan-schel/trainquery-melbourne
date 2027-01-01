import { buildLineTagServiceTagRule } from "./build-line-tag-service-tag-rule.js";
import * as position from "../../config/corequery/stops/stop-position-ids.js";
import * as lineTag from "../../config/corequery/lines/line-tags.js";
import * as serviceTag from "../../config/corequery/lines/service-tags.js";
import type { PlatformRule } from "./types.js";

export const unknownPlatformsRule: PlatformRule = () => null;

export const singlePlatformRule: PlatformRule = () => {
  return {
    id: position.PLATFORM_1,
    confidence: "low",
  };
};

// Albury and Ararat have two platforms, and V/Line services always use platform
// 2, while platform 1 is for interstate trains.
export const singlePlatformRulePlatform2: PlatformRule = () => {
  return {
    id: position.PLATFORM_2,
    confidence: "low",
  };
};

export const [simpleTwoPlatformsMapping, simpleTwoPlatformsRule] =
  buildLineTagServiceTagRule({
    // TODO: Kinda need an "all" line tag?
    [lineTag.SUBURBAN]: {
      [serviceTag.CITYBOUND]: position.PLATFORM_1,
      [serviceTag.OUTBOUND]: position.PLATFORM_2,
    },
    [lineTag.REGIONAL]: {
      [serviceTag.CITYBOUND]: position.PLATFORM_1,
      [serviceTag.OUTBOUND]: position.PLATFORM_2,
    },
  });

export const [cityLoopPlatformsMapping, cityLoopPlatformsRule] =
  buildLineTagServiceTagRule({
    [lineTag.USES_CLIFTON_HILL_CITY_CIRCLE_LOOP]: position.PLATFORM_1,
    [lineTag.USES_CAULFIELD_LOOP]: position.PLATFORM_2,
    [lineTag.USES_NORTHERN_LOOP]: position.PLATFORM_3,
    [lineTag.USES_BURNLEY_LOOP]: position.PLATFORM_4,
  });

export const [metroTunnelPlatformsMapping, metroTunnelPlatformsRule] =
  buildLineTagServiceTagRule({
    [lineTag.METRO_TUNNEL]: {
      [serviceTag.WESTBOUND]: position.PLATFORM_1,
      [serviceTag.EASTBOUND]: position.PLATFORM_2,
    },
  });

export const [
  caulfieldToHawksburnPlatformsMapping,
  caulfieldToHawksburnPlatformsRule,
] = buildLineTagServiceTagRule({
  // i.e. the Frankston line tracks.
  [lineTag.USES_CAULFIELD_THROUGH_LINES]: {
    [serviceTag.CITYBOUND]: position.PLATFORM_1,
    [serviceTag.OUTBOUND]: position.PLATFORM_2,
  },

  // i.e. the Pakenham/Cranbourne line tracks.
  [lineTag.USES_CAULFIELD_LOCAL_LINES]: {
    [serviceTag.CITYBOUND]: position.PLATFORM_3,
    [serviceTag.OUTBOUND]: position.PLATFORM_4,
  },
});

export const [footscrayPlatformsMapping, footscrayPlatformsRule] =
  buildLineTagServiceTagRule({
    [lineTag.METRO_TUNNEL]: {
      [serviceTag.EASTBOUND]: position.PLATFORM_1,
      [serviceTag.WESTBOUND]: position.PLATFORM_2,
    },
    [lineTag.REGIONAL]: {
      [serviceTag.CITYBOUND]: position.PLATFORM_3,
      [serviceTag.OUTBOUND]: position.PLATFORM_4,
    },
    [lineTag.USES_THROUGH_SUBURBAN_LINES]: {
      [serviceTag.CITYBOUND]: position.PLATFORM_5,
      [serviceTag.OUTBOUND]: position.PLATFORM_6,
    },
  });

export const [northMelbournePlatformsMapping, northMelbournePlatformsRule] =
  buildLineTagServiceTagRule({
    [lineTag.USES_EAST_SUBURBAN_LINES]: {
      [serviceTag.CITYBOUND]: position.PLATFORM_1,
      [serviceTag.OUTBOUND]: position.PLATFORM_2,
    },
    [lineTag.USES_MAIN_SUBURBAN_LINES]: {
      [serviceTag.CITYBOUND]: position.PLATFORM_3,
      [serviceTag.OUTBOUND]: position.PLATFORM_4,
    },
    [lineTag.USES_THROUGH_SUBURBAN_LINES]: {
      [serviceTag.CITYBOUND]: position.PLATFORM_5,
      [serviceTag.OUTBOUND]: position.PLATFORM_6,
    },
  });

export const [sunshinePlatformsMapping, sunshinePlatformsRule] =
  buildLineTagServiceTagRule({
    [lineTag.SUBURBAN]: {
      [serviceTag.CITYBOUND]: position.PLATFORM_1,
      [serviceTag.OUTBOUND]: position.PLATFORM_2,
    },
    [lineTag.REGIONAL]: {
      [serviceTag.CITYBOUND]: position.PLATFORM_3,
      [serviceTag.OUTBOUND]: position.PLATFORM_4,
    },
  });

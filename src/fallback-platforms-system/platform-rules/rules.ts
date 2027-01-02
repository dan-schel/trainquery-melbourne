import { buildLineTagServiceTagRule } from "./build-line-tag-service-tag-rule.js";
import * as position from "../../config/corequery/stops/stop-position-ids.js";
import * as lineTag from "../../config/corequery/lines/line-tags.js";
import * as serviceTag from "../../config/corequery/lines/service-tags.js";
import type { PlatformRule } from "./types.js";
import { buildServiceTagRule } from "./build-service-tag-rule.js";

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

// TODO: This and `metroTunnelPlatformsRule` doesn't undergo the same validation
// via unit test that the `buildLineTagServiceTagRule` rules do.
export const simpleTwoPlatformsRule = buildServiceTagRule({
  [serviceTag.CITYBOUND]: position.PLATFORM_1,
  [serviceTag.OUTBOUND]: position.PLATFORM_2,
})[1];

export const [cityLoopPlatformsMapping, cityLoopPlatformsRule] =
  buildLineTagServiceTagRule({
    [lineTag.USES_PLATFORM_1_IN_CITY_LOOP]: position.PLATFORM_1,
    [lineTag.USES_PLATFORM_2_IN_CITY_LOOP]: position.PLATFORM_2,
    [lineTag.USES_PLATFORM_3_IN_CITY_LOOP]: position.PLATFORM_3,
    [lineTag.USES_PLATFORM_4_IN_CITY_LOOP]: position.PLATFORM_4,
  });

export const metroTunnelPlatformsRule = buildServiceTagRule({
  [serviceTag.WESTBOUND]: position.PLATFORM_1,
  [serviceTag.EASTBOUND]: position.PLATFORM_2,
})[1];

export const [
  caulfieldToHawksburnPlatformsMapping,
  caulfieldToHawksburnPlatformsRule,
] = buildLineTagServiceTagRule({
  [lineTag.USES_PLATFORMS_1_AND_2_FROM_CAULFIELD_TO_HAWKSBURN]: {
    [serviceTag.CITYBOUND]: position.PLATFORM_1,
    [serviceTag.OUTBOUND]: position.PLATFORM_2,
  },
  [lineTag.USES_PLATFORMS_3_AND_4_FROM_CAULFIELD_TO_HAWKSBURN]: {
    [serviceTag.CITYBOUND]: position.PLATFORM_3,
    [serviceTag.OUTBOUND]: position.PLATFORM_4,
  },
});

export const [footscrayPlatformsMapping, footscrayPlatformsRule] =
  buildLineTagServiceTagRule({
    [lineTag.USES_METRO_TUNNEL]: {
      [serviceTag.EASTBOUND]: position.PLATFORM_1,
      [serviceTag.WESTBOUND]: position.PLATFORM_2,
    },
    [lineTag.REGIONAL]: {
      [serviceTag.CITYBOUND]: position.PLATFORM_3,
      [serviceTag.OUTBOUND]: position.PLATFORM_4,
    },
    [lineTag.USES_PLATFORMS_5_AND_6_AT_NORTH_MELBOURNE_AND_FOOTSCRAY]: {
      [serviceTag.CITYBOUND]: position.PLATFORM_5,
      [serviceTag.OUTBOUND]: position.PLATFORM_6,
    },
  });

export const [northMelbournePlatformsMapping, northMelbournePlatformsRule] =
  buildLineTagServiceTagRule({
    [lineTag.USES_PLATFORMS_1_AND_2_AT_NORTH_MELBOURNE]: {
      [serviceTag.CITYBOUND]: position.PLATFORM_1,
      [serviceTag.OUTBOUND]: position.PLATFORM_2,
    },
    [lineTag.PRIMARILY_USES_PLATFORMS_3_AND_4_AT_NORTH_MELBOURNE]: {
      [serviceTag.CITYBOUND]: position.PLATFORM_3,
      [serviceTag.OUTBOUND]: position.PLATFORM_4,
    },
    [lineTag.USES_PLATFORMS_5_AND_6_AT_NORTH_MELBOURNE_AND_FOOTSCRAY]: {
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

import { buildLineTagServiceTagRule } from "./rules/line-tag-service-tag-rule.js";
import * as position from "../../config/corequery/stops/stop-position-ids.js";
import * as lineTag from "../../config/corequery/lines/line-tags.js";
import * as serviceTag from "../../config/corequery/lines/service-tags.js";
import type { PlatformRule } from "./types.js";

export const [cityLoopPlatformsMapping, cityLoopPlatformsRule] =
  buildLineTagServiceTagRule({
    [lineTag.CLIFTON_HILL_CITY_CIRCLE_LOOP]: position.PLATFORM_1,
    [lineTag.CAULFIELD_LOOP]: position.PLATFORM_2,
    [lineTag.NORTHERN_LOOP]: position.PLATFORM_3,
    [lineTag.BURNLEY_LOOP]: position.PLATFORM_4,
  });

export const [metroTunnelPlatformsMapping, metroTunnelPlatformsRule] =
  buildLineTagServiceTagRule({
    // TODO: Kinda need an "all" line tag?
    [lineTag.SUBURBAN]: {
      [serviceTag.WESTBOUND]: position.PLATFORM_1,
      [serviceTag.EASTBOUND]: position.PLATFORM_2,
    },
  });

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

export const singlePlatformRule: PlatformRule = () => {
  return {
    id: position.PLATFORM_1,
    confidence: "low",
  };
};

export const singlePlatformRulePlatform2: PlatformRule = () => {
  return {
    id: position.PLATFORM_2,
    confidence: "low",
  };
};

export const unknownPlatformsRule: PlatformRule = () => null;

import type { ServicePosition, Tags } from "corequery";
import * as position from "../../config/corequery/stops/stop-position-ids.js";
import * as line from "../../config/corequery/lines/line-ids.js";
import * as serviceTag from "../../config/corequery/lines/service-tags.js";

export type PlatformGuesstimationContext = {
  lineIds: readonly number[];
  serviceTags: Tags;
  terminusStopId: number;

  // ... and whatever else is needed to accurately guess platforms. Obviously
  // whatever's put here needs to be available in the lightweight departure, so
  // that's the main limiting factor.
};

export type PlatformRule = (
  context: PlatformGuesstimationContext,
) => ServicePosition | null;

export const simpleTwoPlatformsRule: PlatformRule = (context) => {
  const isCitybound = context.serviceTags.has(serviceTag.CITYBOUND);
  const isOutbound = context.serviceTags.has(serviceTag.OUTBOUND);

  if (isCitybound === isOutbound) return null;

  return {
    id: isCitybound ? position.PLATFORM_1 : position.PLATFORM_2,
    confidence: "low",
  };
};

export const unknownPlatformsRule: PlatformRule = () => null;

export const cityLoopStationPlatformsByLine: Readonly<Record<number, number>> =
  {
    [line.MERNDA]: position.PLATFORM_1,
    [line.HURSTBRIDGE]: position.PLATFORM_1,
    [line.CITY_CIRCLE]: position.PLATFORM_1,

    [line.FRANKSTON]: position.PLATFORM_2,
    [line.PAKENHAM]: position.PLATFORM_2,
    [line.CRANBOURNE]: position.PLATFORM_2,

    [line.UPFIELD]: position.PLATFORM_3,
    [line.CRAIGIEBURN]: position.PLATFORM_3,
    [line.FLEMINGTON_RACECOURSE]: position.PLATFORM_3,

    [line.ALAMEIN]: position.PLATFORM_4,
    [line.BELGRAVE]: position.PLATFORM_4,
    [line.LILYDALE]: position.PLATFORM_4,
    [line.GLEN_WAVERLEY]: position.PLATFORM_4,
  };

// Platforms at the underground city loop stations are determined by line.
export const cityLoopStationRule: PlatformRule = (context) => {
  const platforms = new Set(
    context.lineIds.map((x) => cityLoopStationPlatformsByLine[x]),
  );
  if (platforms.size !== 1) return null;

  const platform = [...platforms][0];
  if (platform == null) return null;

  return { id: platform, confidence: "low" };
};

import type { ServicePosition, Tags } from "corequery";
import * as position from "../../config/corequery/stops/stop-position-ids.js";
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

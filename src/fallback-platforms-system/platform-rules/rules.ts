import type { ServicePosition, Tags } from "corequery";
import * as position from "../../config/corequery/stops/stop-position-ids.js";
import * as serviceTag from "../../config/corequery/lines/service-tags.js";

export type PlatformGuesstimationContext = {
  lineIds: readonly number[];
  serviceTags: Tags;
  terminusStopId: number;
};

export type PlatformRule = (
  context: PlatformGuesstimationContext,
) => ServicePosition | null;

export const directionPlatformRule: PlatformRule = (context) => {
  const isCitybound = context.serviceTags.has(serviceTag.CITYBOUND);
  const isOutbound = context.serviceTags.has(serviceTag.OUTBOUND);

  if (isCitybound === isOutbound) return null;

  return {
    id: isCitybound ? position.PLATFORM_1 : position.PLATFORM_2,
    confidence: "low",
  };
};

export const passthroughPlatformRule: PlatformRule = () => null;

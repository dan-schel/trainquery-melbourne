import type { PlatformRule } from "../types.js";
import * as position from "../../../config/corequery/stops/stop-position-ids.js";
import * as serviceTag from "../../../config/corequery/lines/service-tags.js";

export const metroTunnelPlatformsRule: PlatformRule = (context) => {
  const isEastbound = context.serviceTags.has(serviceTag.EASTBOUND);
  const isWestbound = context.serviceTags.has(serviceTag.WESTBOUND);

  if (isEastbound === isWestbound) return null;

  return {
    id: isWestbound ? position.PLATFORM_1 : position.PLATFORM_2,
    confidence: "low",
  };
};

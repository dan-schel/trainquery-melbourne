import type { PlatformRule } from "../types.js";
import * as position from "../../../config/corequery/stops/stop-position-ids.js";
import * as line from "../../../config/corequery/lines/line-ids.js";

export const platformMapping: Readonly<Record<number, number>> = {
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

export const cityLoopPlatformsRule: PlatformRule = (context) => {
  const platforms = new Set(context.lineIds.map((x) => platformMapping[x]));
  if (platforms.size !== 1) return null;

  const platform = [...platforms][0];
  if (platform == null) return null;

  return { id: platform, confidence: "low" };
};

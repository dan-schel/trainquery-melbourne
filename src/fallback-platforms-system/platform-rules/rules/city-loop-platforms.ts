import * as position from "../../../config/corequery/stops/stop-position-ids.js";
import * as lineTag from "../../../config/corequery/lines/line-tags.js";
import { buildLineTagServiceTagRule } from "./line-tag-service-tag-rule.js";

export const [cityLoopPlatformsMapping, cityLoopPlatformsRule] =
  buildLineTagServiceTagRule({
    [lineTag.CLIFTON_HILL_CITY_CIRCLE_LOOP]: position.PLATFORM_1,
    [lineTag.CAULFIELD_LOOP]: position.PLATFORM_2,
    [lineTag.NORTHERN_LOOP]: position.PLATFORM_3,
    [lineTag.BURNLEY_LOOP]: position.PLATFORM_4,
  });

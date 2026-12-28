import * as position from "../../../config/corequery/stops/stop-position-ids.js";
import * as serviceTag from "../../../config/corequery/lines/service-tags.js";
import * as lineTag from "../../../config/corequery/lines/line-tags.js";
import { buildLineTagServiceTagRule } from "./line-tag-service-tag-rule.js";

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

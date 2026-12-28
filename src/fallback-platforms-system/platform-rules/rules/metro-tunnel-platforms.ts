import * as position from "../../../config/corequery/stops/stop-position-ids.js";
import * as serviceTag from "../../../config/corequery/lines/service-tags.js";
import * as lineTag from "../../../config/corequery/lines/line-tags.js";
import { buildLineTagServiceTagRule } from "./line-tag-service-tag-rule.js";

export const [metroTunnelPlatformsMapping, metroTunnelPlatformsRule] =
  buildLineTagServiceTagRule({
    // TODO: Kinda need an "all" line tag?
    [lineTag.SUBURBAN]: {
      [serviceTag.WESTBOUND]: position.PLATFORM_1,
      [serviceTag.EASTBOUND]: position.PLATFORM_2,
    },
  });

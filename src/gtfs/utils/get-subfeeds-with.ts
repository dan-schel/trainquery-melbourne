import type { LineConfig, StopConfig } from "corequery";
import * as lineTag from "../../config/corequery/lines/line-tags.js";
import * as stopTag from "../../config/corequery/stops/stop-tags.js";

export function getSubfeedsWithLine(line: LineConfig) {
  return {
    suburban: line.tags.includes(lineTag.SUBURBAN_GTFS_SUBFEED),
    regional: line.tags.includes(lineTag.REGIONAL_GTFS_SUBFEED),
  };
}

export function getSubfeedsWithStop(stop: StopConfig) {
  return {
    suburban: stop.tags.includes(stopTag.SUBURBAN_GTFS_SUBFEED),
    regional: stop.tags.includes(stopTag.REGIONAL_GTFS_SUBFEED),
  };
}

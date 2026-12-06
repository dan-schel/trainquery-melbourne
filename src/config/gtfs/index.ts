import { lineGtfsIds } from "./line-gtfs-ids.js";
import { lineRoutesMapping } from "./line-routes-mapping.js";
import { stopGtfsIds } from "./stop-gtfs-ids.js";
import type { GtfsConfig } from "corequery-gtfs";
import { bonusLinesMapping } from "./bonus-lines-mapping.js";
import { timezoneConfig } from "./timezone-config.js";
import {
  convertToCorequeryGtfsLineIdsConfig,
  convertToCorequeryGtfsStopIdsConfig,
  splitMultifeedIdConfig,
} from "../../gtfs/ids.js";
import { Tags } from "corequery";
import { serviceTagSuccession } from "../corequery/lines/service-tag-succession.js";
import type { DebugContextualizationHelpersConfig } from "corequery-gtfs";
import { getStopName } from "../../utils/get-stop-name.js";
import { stops } from "../corequery/stops/index.js";
import { getPositionName } from "../../utils/get-position-name.js";

const splitLineGtfsIds = splitMultifeedIdConfig(lineGtfsIds);
const splitStopGtfsIds = splitMultifeedIdConfig(stopGtfsIds);

const applyServiceTagSuccession = (explicitTags: readonly number[]) =>
  Tags.build(explicitTags, serviceTagSuccession).all();

const debugContextualizationHelpers: DebugContextualizationHelpersConfig = {
  getStopName: (stopId: number) => getStopName(stopId, stops),
  getPositionName: (stopId: number, positionId: number) =>
    getPositionName(stopId, positionId, stops),
};

export const suburbanGtfsConfig: GtfsConfig = {
  lineGtfsIds: convertToCorequeryGtfsLineIdsConfig(splitLineGtfsIds.suburban),
  stopGtfsIds: convertToCorequeryGtfsStopIdsConfig(splitStopGtfsIds.suburban),
  lineRoutesMapping: lineRoutesMapping,
  bonusLinesMapping: bonusLinesMapping,
  timezoneConfig: timezoneConfig,
  applyServiceTagSuccession,
  debugContextualizationHelpers,
};

export const regionalGtfsConfig: GtfsConfig = {
  lineGtfsIds: convertToCorequeryGtfsLineIdsConfig(splitLineGtfsIds.regional),
  stopGtfsIds: convertToCorequeryGtfsStopIdsConfig(splitStopGtfsIds.regional),
  lineRoutesMapping: lineRoutesMapping,
  bonusLinesMapping: bonusLinesMapping,
  timezoneConfig: timezoneConfig,
  applyServiceTagSuccession,
  debugContextualizationHelpers,
};

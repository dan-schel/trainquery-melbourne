import {
  applyTagSuccession,
  type TagSuccessionConfig,
} from "../../utils/apply-tag-succession.js";
import * as stopTag from "./stop-tags.js";

const stopTagSuccession: TagSuccessionConfig = {
  [stopTag.CITY_LOOP_UNDERGROUND]: [stopTag.CITY_LOOP],
};

export function applyStopTagSuccession(tags: readonly number[]) {
  return applyTagSuccession(tags, stopTagSuccession);
}

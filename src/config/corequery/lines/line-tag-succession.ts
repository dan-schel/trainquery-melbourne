import {
  applyTagSuccession,
  type TagSuccessionConfig,
} from "../../utils/apply-tag-succession.js";
import * as lineTag from "./line-tags.js";

const lineTagSuccession: TagSuccessionConfig = {
  [lineTag.SUBURBAN_FULL_TIME]: [lineTag.SUBURBAN, lineTag.FULL_TIME],
  [lineTag.REGIONAL]: [lineTag.FULL_TIME],
  [lineTag.DISRUPTIONS_ONLY]: [lineTag.PART_TIME],
  [lineTag.SPECIAL_EVENTS_ONLY]: [lineTag.PART_TIME],
};

export function applyLineTagSuccession(tags: readonly number[]) {
  return applyTagSuccession(tags, lineTagSuccession);
}

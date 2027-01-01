import {
  applyTagSuccession,
  type TagSuccessionConfig,
} from "../../utils/apply-tag-succession.js";
// import * as serviceTag from "./service-tags.js";

const serviceTagSuccession: TagSuccessionConfig = {};

export function applyServiceTagSuccession(tags: readonly number[]) {
  return applyTagSuccession(tags, serviceTagSuccession);
}

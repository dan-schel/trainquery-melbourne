import type { LinesPageConfig } from "corequery";
import * as lineTag from "./lines/line-tags.js";

export const linesPage: LinesPageConfig = {
  sections: [
    { tag: lineTag.SUBURBAN_FULL_TIME, name: "Suburban lines" },
    { tag: lineTag.REGIONAL, name: "Regional lines" },
    { tag: lineTag.SPECIAL_EVENTS_ONLY, name: "Special events only" },
  ],
};

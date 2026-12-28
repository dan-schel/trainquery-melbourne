import type { PlatformGuesstimationContext, PlatformRule } from "../types.js";
import { itsOk, nonNull, parseIntThrow, unique } from "@dan-schel/js-utils";
import { lines } from "../../../config/corequery/lines/index.js";
import { Tags } from "corequery";
import { lineTagSuccession } from "../../../config/corequery/lines/line-tag-succession.js";

// const cityLoopMapping = {
//   [lineTag.CLIFTON_HILL_CITY_CIRCLE_TUNNEL]: position.PLATFORM_1,
//   [lineTag.CAULFIELD_TUNNEL]: position.PLATFORM_2,
//   [lineTag.NORTHERN_TUNNEL]: position.PLATFORM_3,
//   [lineTag.BURNLEY_TUNNEL]: position.PLATFORM_4,
// };

// const caulfieldMapping = {
//   // i.e. the Frankston line tracks.
//   [lineTag.CAUFIELD_THROUGH_LINES]: {
//     [serviceTag.CITYBOUND]: position.PLATFORM_1,
//     [serviceTag.OUTBOUND]: position.PLATFORM_2,
//   },

//   // i.e. the Pakenham/Cranbourne line tracks.
//   [lineTag.CAULFIELD_LOCAL_LINES]: {
//     [serviceTag.CITYBOUND]: position.PLATFORM_3,
//     [serviceTag.OUTBOUND]: position.PLATFORM_4,
//   },
// };

export type LineTagMapping = Record<number, number | Record<number, number>>;
type LineMapping = Record<number, number | Record<number, number>>;

export function buildLineTagServiceTagRule(mapping: LineTagMapping) {
  const lineMapping = convertToLineMapping(mapping);

  const rule: PlatformRule = (context: PlatformGuesstimationContext) => {
    const answers = context.lineIds.flatMap((x) => {
      const innerMapping = lineMapping[x];
      if (innerMapping == null) return [];

      if (typeof innerMapping === "number") return [innerMapping];

      return context.serviceTags
        .all()
        .map((x) => innerMapping[x] ?? null)
        .filter(nonNull);
    });

    // As each service can be on multiple lines and have multiple service tags,
    // it's possible we went down multiple paths in the mapping and got multiple
    // answers (it'll happen when a train is on both the Pakenham and Cranbourne
    // line, for example). If the answers all align, then that's ok. Otherwise
    // we'll have to accept that we don't know, and return `null`.
    const uniqueAnswers = unique(answers);

    if (uniqueAnswers.length === 1) {
      return {
        id: itsOk(uniqueAnswers[0]),
        confidence: "low",
      };
    }

    return null;
  };

  return [mapping, rule] as const;
}

export function convertToLineMapping(mapping: LineTagMapping): LineMapping {
  const result: LineMapping = {};

  for (const [lineTagStr, value] of Object.entries(mapping)) {
    const lineTag = parseIntThrow(lineTagStr);

    const matchingLines = lines.filter((line) => {
      const tags = Tags.build(line.tags, lineTagSuccession);
      return tags.has(lineTag);
    });

    for (const line of matchingLines) {
      if (result[line.id] != null) {
        throw new Error(
          `Line ${line.id} covered by multiple line tags in the mapping.`,
        );
      }

      result[line.id] = value;
    }
  }

  return result;
}

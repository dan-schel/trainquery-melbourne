import { itsOk, nonNull, unique } from "@dan-schel/js-utils";
import type { PlatformGuesstimationContext, PlatformRule } from "./types.js";

export function buildServiceTagRule(mapping: Record<number, number>) {
  const rule: PlatformRule = (context: PlatformGuesstimationContext) => {
    const answers = context.serviceTags
      .all()
      .map((x) => mapping[x] ?? null)
      .filter(nonNull);

    // As each service can have multiple service tags, it's possible we've
    // mapped multiple service tags to platforms and got multiple answers. If
    // the answers all align, then that's ok. Otherwise we'll have to accept
    // that we don't know, and return `null`.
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

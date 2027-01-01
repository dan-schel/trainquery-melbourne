import type { RouteConfig } from "corequery-gtfs";
import * as serviceTag from "../corequery/lines/service-tags.js";
import { getTagName } from "../../utils/get-tag-name.js";

const reversedTags: Record<number, number> = {
  [serviceTag.CITYBOUND]: serviceTag.OUTBOUND,
  [serviceTag.OUTBOUND]: serviceTag.CITYBOUND,
  [serviceTag.CITY_LOOP_CLOCKWISE]: serviceTag.CITY_LOOP_ANTICLOCKWISE,
  [serviceTag.CITY_LOOP_ANTICLOCKWISE]: serviceTag.CITY_LOOP_CLOCKWISE,
  [serviceTag.EASTBOUND]: serviceTag.WESTBOUND,
  [serviceTag.WESTBOUND]: serviceTag.EASTBOUND,

  // Tags which intentionally don't change when reversed. Specified here to
  // differentiate from tags which are missing from this mapping by mistake.
  // For missing tags, `withReversed` will throw an error.
  [serviceTag.DIRECT]: serviceTag.DIRECT,
  [serviceTag.VIA_CITY_LOOP]: serviceTag.VIA_CITY_LOOP,
};

export function withReversedRoutes(
  route: readonly RouteConfig[],
): readonly RouteConfig[] {
  return route.flatMap(withReversedRoute);
}

export function withReversedRoute(route: RouteConfig): readonly RouteConfig[] {
  return [route, buildReversedRoute(route)];
}

function buildReversedRoute(route: RouteConfig): RouteConfig {
  return {
    color: route.color,
    stops: [...route.stops].reverse(),
    serviceTags: route.serviceTags.map((tag) => {
      const reversedTag = reversedTags[tag];
      if (reversedTag == null) {
        throw new Error(`Unknown tag ${getTagName(tag, "service") ?? tag}.`);
      }
      return reversedTag;
    }),
  };
}

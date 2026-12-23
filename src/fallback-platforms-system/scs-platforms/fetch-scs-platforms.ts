import {
  scsPlatformsSchema,
  type ScsPlatforms,
} from "./scs-platforms-schema.js";

// TODO: Extract `https://vtar.trainquery.com` as a constant somewhere.
//
// TODO: The relay's `status.json` endpoint returns the URLs to use for each
// data source, including the GTFS feeds, and this one. I think we should
// ultimately switch to using that, since the URLs might be dynamic in future
// to support multiple versions of the same data and a smooth cutover.
const url = "https://vtar.trainquery.com/scs-platforms.json";

export async function fetchScsPlatforms(
  relayKey: string,
): Promise<ScsPlatforms> {
  const res = await fetch(url, {
    headers: { "relay-key": relayKey },
  });

  if (!res.ok) throw new Error(`Got ${res.status} error fetching "${url}".`);

  return scsPlatformsSchema.parse(await res.json())[1181];
}

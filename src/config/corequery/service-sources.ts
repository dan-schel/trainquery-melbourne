import {
  Departure,
  EntireVehicleFormsServiceConnection,
  GenericConnection,
  Service,
  ServiceOriginatingMovement,
  ServicePassingMovement,
  ServiceRegularMovement,
  ServiceTerminatingMovement,
  Tags,
  type ServiceSource,
  type ServiceSourcesConfig,
} from "corequery";
import { GtfsServiceSource, GtfsSystem } from "corequery-gtfs";
import type { RelayManager } from "../../relay/relay-manager.js";
import type { FallbackPlatformsSystem } from "../../fallback-platforms-system/fallback-platforms-system.js";

export function createServiceSources(
  relayManager: RelayManager,
): ServiceSourcesConfig {
  return [
    createServiceSource(
      "gtfs-suburban",
      "GTFS (suburban)",
      relayManager.suburbanGtfs,
      relayManager.fallbackPlatformsSystem,
    ),
    createServiceSource(
      "gtfs-regional",
      "GTFS (regional)",
      relayManager.regionalGtfs,
      relayManager.fallbackPlatformsSystem,
    ),
  ];
}

function createServiceSource(
  sourceId: string,
  name: string,
  gtfsSystem: GtfsSystem,
  fallbackPlatformsSystem: FallbackPlatformsSystem,
): ServiceSource {
  const gtfsServiceSource = new GtfsServiceSource<
    Departure,
    Service,
    Tags,
    ServiceOriginatingMovement,
    ServiceRegularMovement,
    ServiceTerminatingMovement,
    ServicePassingMovement,
    EntireVehicleFormsServiceConnection,
    GenericConnection
  >({
    sourceId,
    name,
    gtfsSystem,

    departureIterationLimitHours: 14 * 24, // 14 days
    timeRounding: "nearest-minute",

    buildDeparture: (x) => new Departure(x),
    buildService: (x) => new Service(x),

    // TODO: It doesn't take tag succession into account, and I have a TODO in
    // corequery-gtfs to address this. I shouldn't have to handle it here. It
    // should be done during GTFS parsing, upfront.
    buildTags: (x) => new Tags(x),

    buildServiceOriginatingMovement: (x) => new ServiceOriginatingMovement(x),
    buildServiceRegularMovement: (x) => new ServiceRegularMovement(x),
    buildServiceTerminatingMovement: (x) => new ServiceTerminatingMovement(x),
    buildServicePassingMovement: (x) => new ServicePassingMovement(x),
    buildServiceEntireVehicleFormsConnection: (x) =>
      new EntireVehicleFormsServiceConnection(x),
    buildServiceGenericConnection: (x) => new GenericConnection(x),
  });

  return fallbackPlatformsSystem.wrapServiceSource(gtfsServiceSource);
}

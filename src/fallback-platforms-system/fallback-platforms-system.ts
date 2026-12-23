import type {
  Departure,
  LightweightDeparture,
  Service,
  ServiceSource,
} from "corequery";
import { FallbackPlatformsServiceSourceAdapter } from "./fallback-platforms-service-source-adapter.js";
import type { ScsPlatforms } from "./scs-platforms/scs-platforms-schema.js";

export class FallbackPlatformsSystem {
  private _scsPlatforms: ScsPlatforms | null;

  constructor() {
    this._scsPlatforms = null;
  }

  onNewScsPlatforms(scsPlatforms: ScsPlatforms) {
    this._scsPlatforms = scsPlatforms;
  }

  wrapServiceSource(source: ServiceSource): ServiceSource {
    return new FallbackPlatformsServiceSourceAdapter(source, this);
  }

  applyPlatformsToService(service: Service): Service {
    // TODO: Implement.
    return service;
  }

  applyPlatformsToDeparture(departure: Departure): Departure {
    // TODO: Implement.
    return departure;
  }

  applyPlatformsToLightweightDeparture(
    departure: LightweightDeparture,
  ): LightweightDeparture {
    // TODO: Implement.
    return departure;
  }
}

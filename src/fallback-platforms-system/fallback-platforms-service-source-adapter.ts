import type {
  Departure,
  DeparturesIterationDirection,
  DeparturesIterator,
  DynamicPageSystem,
  LightweightDeparture,
  Service,
  ServiceSource,
} from "corequery";
import type { FallbackPlatformsSystem } from "./fallback-platforms-system.js";

export class FallbackPlatformsServiceSourceAdapter implements ServiceSource {
  constructor(
    private readonly _innerSource: ServiceSource,
    private readonly _platformsSystem: FallbackPlatformsSystem,
  ) {}

  get sourceId() {
    return this._innerSource.sourceId;
  }

  get name() {
    return this._innerSource.name;
  }

  get debugPageSystemPath() {
    return this._innerSource.debugPageSystemPath;
  }

  async getService(intrasourceId: string): Promise<Service | null> {
    const service = await this._innerSource.getService(intrasourceId);
    if (service == null) return null;

    return this._platformsSystem.applyPlatformsToService(service);
  }

  getDeparturesIterator(
    stopId: number,
    instant: Temporal.Instant,
    direction: DeparturesIterationDirection,
  ): DeparturesIterator {
    return new FallbackPlatformsDepartureIteratorAdapter(
      this._innerSource.getDeparturesIterator(stopId, instant, direction),
      this._platformsSystem,
    );
  }

  getDebugPageSystem(): DynamicPageSystem {
    return this._innerSource.getDebugPageSystem();
  }
}

export class FallbackPlatformsDepartureIteratorAdapter implements DeparturesIterator {
  constructor(
    private readonly _innerIterator: DeparturesIterator,
    private readonly _platformsSystem: FallbackPlatformsSystem,
  ) {}

  async peek(): Promise<LightweightDeparture | null> {
    const result = await this._innerIterator.peek();
    if (result == null) return null;

    return this._platformsSystem.applyPlatformsToLightweightDeparture(result);
  }

  async skip(): Promise<void> {
    return await this._innerIterator.skip();
  }

  async take(): Promise<Departure> {
    const result = await this._innerIterator.take();
    return this._platformsSystem.applyPlatformsToDeparture(result);
  }
}

import type {
  Departure,
  LightweightDeparture,
  Service,
  ServiceMovement,
  ServicePosition,
  ServiceServicingMovement,
  ServiceSource,
} from "corequery";
import { FallbackPlatformsServiceSourceAdapter } from "./fallback-platforms-service-source-adapter.js";
import type { ScsPlatforms } from "./scs-platforms/scs-platforms-schema.js";
import * as stop from "../config/corequery/stops/stop-ids.js";
import type { Trainquery } from "../index.js";
import { itsOk } from "@dan-schel/js-utils";
import { platformRulesMapping } from "./platform-rules/platform-rules-mapping.js";
import type { PlatformGuesstimationContext } from "./platform-rules/rules.js";

export class FallbackPlatformsSystem {
  private _scsPlatforms: ScsPlatforms | null;

  constructor(private readonly _app: Trainquery) {
    this._scsPlatforms = null;
  }

  onNewScsPlatforms(scsPlatforms: ScsPlatforms) {
    this._scsPlatforms = scsPlatforms;
  }

  wrapServiceSource(source: ServiceSource): ServiceSource {
    return new FallbackPlatformsServiceSourceAdapter(source, this);
  }

  applyPlatformsToService(service: Service): Service {
    return service.with({
      movements: service.movements.map((movement) =>
        this._applyPlatformsToMovement(movement, {
          lineIds: service.lineIds,
          serviceTags: service.tags,
          terminusStopId: service.termination.stopId,
        }),
      ),
    });
  }

  applyPlatformsToDeparture(departure: Departure): Departure {
    return departure.with({
      service: this.applyPlatformsToService(departure.service),
    });
  }

  applyPlatformsToLightweightDeparture(
    departure: LightweightDeparture,
  ): LightweightDeparture {
    return {
      ...departure,
      movement: this._applyPlatformsToServicingMovement(departure.movement, {
        lineIds: departure.lineIds,
        serviceTags: departure.serviceTags,
        terminusStopId: departure.terminusStopId,
      }),
    };
  }

  private _applyPlatformsToMovement(
    movement: ServiceMovement,
    context: PlatformGuesstimationContext,
  ): ServiceMovement {
    if (movement.type === "passing") return movement;
    return this._applyPlatformsToServicingMovement(movement, context);
  }

  private _applyPlatformsToServicingMovement(
    movement: ServiceServicingMovement,
    context: PlatformGuesstimationContext,
  ): ServiceServicingMovement {
    // If there's already platform data from GTFS, take that as authoritative.
    if (movement.currentPosition != null) return movement;

    let updatedMovement = movement;
    if (movement.stopId === stop.SOUTHERN_CROSS) {
      updatedMovement = this._applyPlatformsToMovementAtSouthernCross(
        movement,
        context,
      );
    }
    if (updatedMovement.currentPosition != null) return updatedMovement;

    // TODO: Refactor this.

    const rule = platformRulesMapping[movement.stopId];
    const currentPosition =
      rule?.(context) ?? this._getSinglePlatformPosition(movement.stopId);
    if (currentPosition == null) return updatedMovement;

    return updatedMovement.with({ currentPosition });
  }

  private _getSinglePlatformPosition(stopId: number): ServicePosition | null {
    const positions = this._app.stops.require(stopId).positions;
    const [only] = positions;
    if (positions.length !== 1 || only == null) return null;

    return { id: only.id, confidence: "low" };
  }

  private _applyPlatformsToMovementAtSouthernCross(
    movement: ServiceServicingMovement,
    context: PlatformGuesstimationContext,
  ): ServiceServicingMovement {
    if (movement.type !== "originating") return movement;

    const scheduledDepartureTime =
      movement.formerDepartureTime ?? movement.departureTime;

    const terminus = this._app.stops.require(context.terminusStopId);

    const matches = (this._scsPlatforms ?? []).filter(
      (x) =>
        x.terminusName === terminus.name &&
        x.scheduledDepartureTime.equals(scheduledDepartureTime),
    );
    if (matches.length !== 1) return movement;

    const match = itsOk(matches[0]);

    // Southern Cross platform names are like "16A", but the relay returns
    // `platform` values like "16a".
    //
    // TODO: This wouldn't be necessary if the relay didn't intentionally
    // .toLowerCase() the platform numbers it reads from V/Line's website. Once
    // TrainQuery v3 is decommissioned, there's no need for the relay to do that
    // anymore.
    const matchPlatformName = match.platform.toUpperCase();

    const stop = this._app.stops.require(movement.stopId);
    const position = stop.positions.find((x) => x.name === matchPlatformName);
    if (position == null) return movement;

    return movement.with({
      currentPosition: {
        id: position.id,
        confidence: "high",
      },
    });
  }
}

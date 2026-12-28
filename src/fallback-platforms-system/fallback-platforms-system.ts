import type {
  Departure,
  LightweightDeparture,
  Service,
  ServiceMovement,
  ServiceServicingMovement,
  ServiceSource,
} from "corequery";
import { FallbackPlatformsServiceSourceAdapter } from "./fallback-platforms-service-source-adapter.js";
import type { ScsPlatforms } from "./scs-platforms/scs-platforms-schema.js";
import type { Trainquery } from "../index.js";
import { itsOk } from "@dan-schel/js-utils";
import { platformRulesMapping } from "./platform-rules/platform-rules-mapping.js";
import type { PlatformGuesstimationContext } from "./platform-rules/types.js";
import { SOUTHERN_CROSS } from "../config/corequery/stops/stop-ids.js";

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
    // We take platform data in this order of authority:
    //
    // 1) Platforms given in the GTFS feed.
    // 2) Platforms from the Southern Cross platform data.
    // 3) Platform rules defined in `platformRulesMapping`.
    //
    // If a previous source has already provided a platform, then the subsequent
    // sources will not override it.

    return this._applyPlatformsToMovementViaRules(
      // This will do nothing if it's not at Southern Cross.
      this._applyPlatformsToMovementAtSouthernCross(movement, context),

      context,
    );
  }

  private _applyPlatformsToMovementAtSouthernCross(
    movement: ServiceServicingMovement,
    context: PlatformGuesstimationContext,
  ): ServiceServicingMovement {
    if (movement.stopId !== SOUTHERN_CROSS) return movement;
    if (movement.currentPosition != null) return movement;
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

  private _applyPlatformsToMovementViaRules(
    movement: ServiceServicingMovement,
    context: PlatformGuesstimationContext,
  ): ServiceServicingMovement {
    if (movement.currentPosition != null) return movement;

    const rule = platformRulesMapping[movement.stopId];
    if (rule == null) return movement;

    const currentPosition = rule(context);
    if (currentPosition == null) return movement;

    return movement.with({ currentPosition });
  }
}

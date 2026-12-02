import type { GetViaStringForDepartureConfig } from "corequery";
import * as stop from "./stops/stop-ids.js";
import * as serviceTag from "./lines/service-tags.js";

export const getViaStringForDeparture: GetViaStringForDepartureConfig = (
  departure,
  vehicleMovementsOfInterest,
) => {
  if (vehicleMovementsOfInterest.length === 1) return null;

  const futureStops = vehicleMovementsOfInterest
    .slice(1, -1)
    .filter((movement) => movement.isServicing)
    .map((movement) => movement.stopId);

  const goesViaLoop =
    futureStops.includes(stop.FLAGSTAFF) &&
    futureStops.includes(stop.MELBOURNE_CENTRAL) &&
    futureStops.includes(stop.PARLIAMENT);

  const goesViaFlindersStreet = futureStops.includes(stop.FLINDERS_STREET);

  const continues = departure.service.nextServiceOfEntireVehicle != null;

  if (goesViaFlindersStreet && goesViaLoop) {
    return "via Flinders Street & Loop";
  }

  if (goesViaFlindersStreet && continues) {
    return "via Flinders Street";
  }

  if (futureStops.includes(stop.TOWN_HALL)) {
    return "via Town Hall";
  }

  if (goesViaLoop) {
    return "via City Loop";
  }

  if (departure.service.tags.has(serviceTag.OUTBOUND)) {
    if (futureStops.includes(stop.TRARALGON)) return "via Traralgon";
    if (futureStops.includes(stop.SEYMOUR)) return "via Seymour";
    if (futureStops.includes(stop.BENDIGO)) return "via Bendigo";
    if (futureStops.includes(stop.BALLARAT)) return "via Ballarat";
    if (futureStops.includes(stop.GEELONG)) return "via Geelong";
  }

  return null;
};

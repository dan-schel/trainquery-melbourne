import * as stop from "../../stops/stop-ids.js";
import * as line from "../../lines/line-ids.js";
import * as serviceTag from "../../lines/service-tags.js";

const cliftonHillTunnel = [line.HURSTBRIDGE, line.MERNDA];

const cityCircleTunnel = [line.CITY_CIRCLE];

const caulfieldTunnel = [line.FRANKSTON];

const northernTunnel = [line.CRAIGIEBURN, line.UPFIELD];

const burnleyTunnel = [
  line.ALAMEIN,
  line.BELGRAVE,
  line.GLEN_WAVERLEY,
  line.LILYDALE,
];

const linesTowardSouthernCross = [
  ...cliftonHillTunnel,
  ...cityCircleTunnel,
  ...caulfieldTunnel,
  ...burnleyTunnel,
];

const linesTowardNorthMelbourne = northernTunnel;

const linesTowardJolimont = cliftonHillTunnel;

const linesTowardFlindersStreet = [...cityCircleTunnel, ...northernTunnel];

const linesTowardsRichmond = [...caulfieldTunnel, ...burnleyTunnel];

const allLines = [
  ...cliftonHillTunnel,
  ...cityCircleTunnel,
  ...caulfieldTunnel,
  ...northernTunnel,
  ...burnleyTunnel,
];

type CityLoopDirections = Record<number, Record<number, CityLoopDirection>>;
type CityLoopDirection = { serviceTags: number; lineIds: number[] };

export const cityLoopDirections: CityLoopDirections = {
  [stop.FLAGSTAFF]: {
    [stop.SOUTHERN_CROSS]: {
      serviceTags: serviceTag.CITY_LOOP_ANTICLOCKWISE,
      lineIds: linesTowardSouthernCross,
    },

    [stop.NORTH_MELBOURNE]: {
      serviceTags: serviceTag.CITY_LOOP_ANTICLOCKWISE,
      lineIds: linesTowardNorthMelbourne,
    },

    [stop.MELBOURNE_CENTRAL]: {
      serviceTags: serviceTag.CITY_LOOP_CLOCKWISE,
      lineIds: allLines,
    },
  },

  [stop.MELBOURNE_CENTRAL]: {
    [stop.FLAGSTAFF]: {
      serviceTags: serviceTag.CITY_LOOP_ANTICLOCKWISE,
      lineIds: allLines,
    },

    [stop.PARLIAMENT]: {
      serviceTags: serviceTag.CITY_LOOP_CLOCKWISE,
      lineIds: allLines,
    },
  },

  [stop.PARLIAMENT]: {
    [stop.MELBOURNE_CENTRAL]: {
      serviceTags: serviceTag.CITY_LOOP_ANTICLOCKWISE,
      lineIds: allLines,
    },

    [stop.JOLIMONT]: {
      serviceTags: serviceTag.CITY_LOOP_CLOCKWISE,
      lineIds: linesTowardJolimont,
    },

    [stop.RICHMOND]: {
      serviceTags: serviceTag.CITY_LOOP_CLOCKWISE,
      lineIds: linesTowardsRichmond,
    },

    [stop.FLINDERS_STREET]: {
      serviceTags: serviceTag.CITY_LOOP_CLOCKWISE,
      lineIds: linesTowardFlindersStreet,
    },
  },
};

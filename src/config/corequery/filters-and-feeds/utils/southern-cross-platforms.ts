import * as position from "../../stops/stop-position-ids.js";

export const southernCrossPlatforms: Record<string, number[]> = {
  "1": [position.PLATFORM_1],
  "2": [position.PLATFORM_2, position.PLATFORM_2A, position.PLATFORM_2B],
  "3": [position.PLATFORM_3, position.PLATFORM_3A, position.PLATFORM_3B],
  "4": [position.PLATFORM_4, position.PLATFORM_4A, position.PLATFORM_4B],
  "5": [position.PLATFORM_5, position.PLATFORM_5A, position.PLATFORM_5B],
  "6": [position.PLATFORM_6, position.PLATFORM_6A, position.PLATFORM_6B],
  "7": [position.PLATFORM_7, position.PLATFORM_7A, position.PLATFORM_7B],
  "8": [
    position.PLATFORM_8,
    position.PLATFORM_8A,
    position.PLATFORM_8B,
    position.PLATFORM_8S,
  ],
  "9": [position.PLATFORM_9],
  "10": [position.PLATFORM_10],
  "11": [position.PLATFORM_11],
  "12": [position.PLATFORM_12],
  "13": [position.PLATFORM_13],
  "14": [position.PLATFORM_14],
  "15": [position.PLATFORM_15, position.PLATFORM_15A, position.PLATFORM_15B],
  "16": [position.PLATFORM_16, position.PLATFORM_16A, position.PLATFORM_16B],
};

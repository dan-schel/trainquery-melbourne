import type { ScsPlatforms } from "./scs-platforms/scs-platforms-schema.js";

export class FallbackPlatformsSystem {
  private _scsPlatforms: ScsPlatforms | null;

  constructor() {
    this._scsPlatforms = null;
  }

  onNewScsPlatforms(scsPlatforms: ScsPlatforms) {
    this._scsPlatforms = scsPlatforms;
  }
}

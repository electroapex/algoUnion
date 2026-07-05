import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosGetRequest } from "../../../utils/api_client.js";

/**
 * Repository class for fetching workspace theme appearance.
 */
export class GetAppearanceSettingsRepository extends BaseRepository {
  constructor(payload = {}, retryAttempts = 1) {
    super({ endpoint: "/settings/appearance", payload, retryAttempts });
  }

  onDevise() {
    createAxiosGetRequest(this.endpoint, this.payload)
      .then((data) => {
        this._onSuccess(data);
      })
      .catch((err) => {
        this._onServerException(err);
      });
  }
}

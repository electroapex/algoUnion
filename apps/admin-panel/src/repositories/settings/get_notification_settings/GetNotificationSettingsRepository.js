import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosGetRequest } from "../../../utils/api_client.js";

/**
 * Repository class for fetching email notification configs.
 */
export class GetNotificationSettingsRepository extends BaseRepository {
  constructor(payload = {}, retryAttempts = 1) {
    super({ endpoint: "/settings/notifications", payload, retryAttempts });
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

import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosPatchRequest } from "../../../utils/api_client.js";

/**
 * Repository class for modifying email notification config.
 */
export class UpdateNotificationSettingRepository extends BaseRepository {
  constructor(title, enabled, retryAttempts = 1) {
    super({
      endpoint: "/settings/notifications",
      payload: { title, enabled },
      retryAttempts,
    });
  }

  onDevise() {
    createAxiosPatchRequest(this.endpoint, this.payload)
      .then((data) => {
        this._onSuccess(data);
      })
      .catch((err) => {
        this._onServerException(err);
      });
  }
}

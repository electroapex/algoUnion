import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosPatchRequest } from "../../../utils/api_client.js";

/**
 * Repository class for toggling section visibility status.
 */
export class UpdateSectionStatusRepository extends BaseRepository {
  constructor(name, enabled, retryAttempts = 1) {
    super({
      endpoint: "/website/sections",
      payload: { name, enabled },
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

import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosPutRequest } from "../../../utils/api_client.js";

/**
 * Repository class for modifying workspace organization settings.
 */
export class UpdateOrganizationSettingsRepository extends BaseRepository {
  constructor(payload = {}, retryAttempts = 1) {
    super({ endpoint: "/settings/organization", payload, retryAttempts });
  }

  onDevise() {
    createAxiosPutRequest(this.endpoint, this.payload)
      .then((data) => {
        this._onSuccess(data);
      })
      .catch((err) => {
        this._onServerException(err);
      });
  }
}

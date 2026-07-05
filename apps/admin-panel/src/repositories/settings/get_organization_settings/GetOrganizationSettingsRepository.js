import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosGetRequest } from "../../../utils/api_client.js";

/**
 * Repository class for fetching workspace organization settings.
 */
export class GetOrganizationSettingsRepository extends BaseRepository {
  constructor(payload = {}, retryAttempts = 1) {
    super({ endpoint: "/settings/organization", payload, retryAttempts });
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

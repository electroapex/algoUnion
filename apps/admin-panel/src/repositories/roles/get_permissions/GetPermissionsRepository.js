import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosGetRequest } from "../../../utils/api_client.js";

/**
 * Repository class for fetching access control permissions list.
 */
export class GetPermissionsRepository extends BaseRepository {
  constructor(payload = {}, retryAttempts = 1) {
    super({ endpoint: "/roles/permissions", payload, retryAttempts });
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

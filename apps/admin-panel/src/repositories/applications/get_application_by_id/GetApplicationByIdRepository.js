import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosGetRequest } from "../../../utils/api_client.js";

/**
 * Repository class for fetching an application by its unique ID.
 */
export class GetApplicationByIdRepository extends BaseRepository {
  constructor(id, retryAttempts = 1) {
    super({ endpoint: `/applications/${id}`, retryAttempts });
  }

  onDevise() {
    createAxiosGetRequest(this.endpoint)
      .then((data) => {
        this._onSuccess(data);
      })
      .catch((err) => {
        this._onServerException(err);
      });
  }
}

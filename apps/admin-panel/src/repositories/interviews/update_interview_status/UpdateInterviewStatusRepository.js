import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosPatchRequest } from "../../../utils/api_client.js";

/**
 * Repository class for updating interview status.
 */
export class UpdateInterviewStatusRepository extends BaseRepository {
  constructor(id, status, retryAttempts = 1) {
    super({
      endpoint: `/interviews/${id}/status`,
      payload: { status },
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

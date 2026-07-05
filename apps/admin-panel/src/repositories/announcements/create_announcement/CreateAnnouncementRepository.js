import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosPostRequest } from "../../../utils/api_client.js";

/**
 * Repository class for performing API operations to create a broadcast.
 */
export class CreateAnnouncementRepository extends BaseRepository {
  constructor(payload = {}, retryAttempts = 1) {
    super({ endpoint: "/announcements", payload, retryAttempts });
  }

  onDevise() {
    createAxiosPostRequest(this.endpoint, this.payload)
      .then((data) => {
        this._onSuccess(data);
      })
      .catch((err) => {
        this._onServerException(err);
      });
  }
}

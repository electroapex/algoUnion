import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosPatchRequest } from "../../../utils/api_client.js";

/**
 * Repository class for marking a specific notification as read.
 */
export class MarkNotificationAsReadRepository extends BaseRepository {
  constructor(id, retryAttempts = 1) {
    super({ endpoint: `/notifications/${id}/read`, retryAttempts });
  }

  onDevise() {
    createAxiosPatchRequest(this.endpoint)
      .then((data) => {
        this._onSuccess(data);
      })
      .catch((err) => {
        this._onServerException(err);
      });
  }
}

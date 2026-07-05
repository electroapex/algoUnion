import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosPostRequest } from "../../../utils/api_client.js";

/**
 * Repository class for marking all notifications as read.
 */
export class MarkAllNotificationsAsReadRepository extends BaseRepository {
  constructor(retryAttempts = 1) {
    super({ endpoint: "/notifications/read-all", retryAttempts });
  }

  onDevise() {
    createAxiosPostRequest(this.endpoint)
      .then((data) => {
        this._onSuccess(data);
      })
      .catch((err) => {
        this._onServerException(err);
      });
  }
}

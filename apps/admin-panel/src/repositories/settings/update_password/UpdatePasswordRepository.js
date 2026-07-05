import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosPostRequest } from "../../../utils/api_client.js";

/**
 * Repository class for modifying security credentials.
 */
export class UpdatePasswordRepository extends BaseRepository {
  constructor(current, newPass, retryAttempts = 1) {
    super({
      endpoint: "/settings/password",
      payload: { current, newPass },
      retryAttempts,
    });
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

import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosPostRequest } from "../../../utils/api_client.js";

/**
 * Repository class for modifying access control permissions.
 */
export class UpdatePermissionRepository extends BaseRepository {
  constructor(role, permission, enabled, retryAttempts = 1) {
    super({
      endpoint: "/roles/matrix",
      payload: { role, permission, enabled },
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

import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosPutRequest } from "../../../utils/api_client.js";

/**
 * Repository class for modifying website hero config settings.
 */
export class UpdateHeroSectionRepository extends BaseRepository {
  constructor(payload = {}, retryAttempts = 1) {
    super({ endpoint: "/website/hero", payload, retryAttempts });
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

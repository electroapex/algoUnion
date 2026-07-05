import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosPutRequest } from "../../../utils/api_client.js";

/**
 * Repository class for updating website SEO meta tags configs.
 */
export class UpdateSeoMetaRepository extends BaseRepository {
  constructor(payload = {}, retryAttempts = 1) {
    super({ endpoint: "/website/seo", payload, retryAttempts });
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

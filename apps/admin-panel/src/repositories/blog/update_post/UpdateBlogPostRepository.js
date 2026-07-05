import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosPatchRequest } from "../../../utils/api_client.js";

/**
 * Repository class for updating a blog post.
 */
export class UpdateBlogPostRepository extends BaseRepository {
  constructor(id, payload = {}, retryAttempts = 1) {
    super({ endpoint: `/blog/${id}`, payload, retryAttempts });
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

import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosPostRequest } from "../../../utils/api_client.js";

/**
 * Repository class for creating a new blog post.
 */
export class CreateBlogPostRepository extends BaseRepository {
  constructor(payload = {}, retryAttempts = 1) {
    super({ endpoint: "/blog", payload, retryAttempts });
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

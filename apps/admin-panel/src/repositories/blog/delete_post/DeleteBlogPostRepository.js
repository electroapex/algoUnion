import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosDeleteRequest } from "../../../utils/api_client.js";

/**
 * Repository class for deleting a blog post.
 */
export class DeleteBlogPostRepository extends BaseRepository {
  constructor(id, retryAttempts = 1) {
    super({ endpoint: `/blog/${id}`, retryAttempts });
  }

  onDevise() {
    createAxiosDeleteRequest(this.endpoint)
      .then((data) => {
        this._onSuccess(data);
      })
      .catch((err) => {
        this._onServerException(err);
      });
  }
}

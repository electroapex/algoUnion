import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosGetRequest } from "../../../utils/api_client.js";

/**
 * Repository class for fetching a blog post by its unique ID.
 */
export class GetBlogPostByIdRepository extends BaseRepository {
  constructor(id, retryAttempts = 1) {
    super({ endpoint: `/blog/${id}`, retryAttempts });
  }

  onDevise() {
    createAxiosGetRequest(this.endpoint)
      .then((data) => {
        this._onSuccess(data);
      })
      .catch((err) => {
        this._onServerException(err);
      });
  }
}

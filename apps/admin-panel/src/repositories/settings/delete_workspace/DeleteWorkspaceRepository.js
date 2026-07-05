import { BaseRepository } from '../../__base__/BaseRepository.js';
import { createAxiosDeleteRequest } from '../../../utils/api_client.js';

/**
 * Repository class for deleting a workspace directory.
 */
export class DeleteWorkspaceRepository extends BaseRepository {
  constructor(retryAttempts = 1) {
    super({ endpoint: '/settings/workspace', retryAttempts });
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

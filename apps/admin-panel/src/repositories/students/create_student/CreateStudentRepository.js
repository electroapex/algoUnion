import { BaseRepository } from "../../__base__/BaseRepository.js";
import { createAxiosPostRequest } from "../../../utils/api_client.js";

/**
 * Repository class for adding a student to the database.
 */
export class CreateStudentRepository extends BaseRepository {
  constructor(payload = {}, retryAttempts = 1) {
    super({ endpoint: "/students", payload, retryAttempts });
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

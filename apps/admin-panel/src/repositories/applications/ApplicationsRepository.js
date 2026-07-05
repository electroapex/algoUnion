import { GetApplicationsRepository } from "./get_applications/GetApplicationsRepository.js";
import { GetApplicationByIdRepository } from "./get_application_by_id/GetApplicationByIdRepository.js";
import { UpdateApplicationStatusRepository } from "./update_application_status/UpdateApplicationStatusRepository.js";
import { GetApplicationsStatsRepository } from "./get_applications_stats/GetApplicationsStatsRepository.js";

/**
 * ApplicationsRepository queries and updates candidate profiles by calling backend endpoints.
 * Wraps individual BaseRepository executions in Promise interfaces.
 */
export class ApplicationsRepository {
  /**
   * Fetches all application records from the backend.
   * @returns {Promise<import("../types").Application[]>}
   */
  async getApplications(params = {}) {
    return new Promise((resolve, reject) => {
      new GetApplicationsRepository(params)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Fetches a single application by ID from the backend.
   * @param {string} id Unique identifier of the application.
   * @returns {Promise<import("../types").Application | null>}
   */
  async getApplicationById(id) {
    return new Promise((resolve, reject) => {
      new GetApplicationByIdRepository(id)
        .addOnSuccessListener(resolve)
        .addOnFailureListener((err) => {
          if (err && err.response?.status === 404) {
            resolve(null);
          } else {
            reject(err);
          }
        })
        .addOnServerExceptionListener((err) => {
          if (err && err.response?.status === 404) {
            resolve(null);
          } else {
            reject(err);
          }
        })
        .execute();
    });
  }

  /**
   * Dispatches status updates to the backend.
   * @param {string} id Target application identifier.
   * @param {import("../types").ApplicationStatus} status New application status.
   * @returns {Promise<import("../types").Application>}
   */
  async updateApplicationStatus(id, status) {
    return new Promise((resolve, reject) => {
      new UpdateApplicationStatusRepository(id, status)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Fetches application pipeline counts.
   * @returns {Promise<object>}
   */
  async getApplicationsStats() {
    return new Promise((resolve, reject) => {
      new GetApplicationsStatsRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }
}

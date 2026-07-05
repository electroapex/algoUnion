import { GetInterviewsRepository } from "./get_interviews/GetInterviewsRepository.js";
import { ScheduleInterviewRepository } from "./schedule_interview/ScheduleInterviewRepository.js";
import { UpdateInterviewStatusRepository } from "./update_interview_status/UpdateInterviewStatusRepository.js";
import { GetInterviewsStatsRepository } from "./get_interviews_stats/GetInterviewsStatsRepository.js";

/**
 * InterviewsRepository handles calendar slots and status updates via API calls.
 * Wraps individual BaseRepository executions in Promise interfaces.
 */
export class InterviewsRepository {
  /**
   * Fetches all interviews from the backend.
   * @param {object} params Query parameters.
   * @returns {Promise<any>}
   */
  async getInterviews(params = {}) {
    return new Promise((resolve, reject) => {
      new GetInterviewsRepository(params)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Sends a payload to schedule a new interview slot.
   * @param {object} interview Primary details of the interview.
   * @returns {Promise<import("../types").Interview>}
   */
  async scheduleInterview(interview) {
    return new Promise((resolve, reject) => {
      new ScheduleInterviewRepository(interview)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Updates the workflow status of an interview.
   * @param {string} id Target interview identifier.
   * @param {string} status New status.
   * @returns {Promise<import("../types").Interview>}
   */
  async updateInterviewStatus(id, status) {
    return new Promise((resolve, reject) => {
      new UpdateInterviewStatusRepository(id, status)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Fetches interview stats from the backend.
   * @returns {Promise<object>}
   */
  async getInterviewsStats() {
    return new Promise((resolve, reject) => {
      new GetInterviewsStatsRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }
}

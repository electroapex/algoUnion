import { GetRecruitersRepository } from "./get_recruiters/GetRecruitersRepository.js";
import { InviteRecruiterRepository } from "./invite_recruiter/InviteRecruiterRepository.js";
import { GetRecruitersStatsRepository } from "./get_recruiters_stats/GetRecruitersStatsRepository.js";

/**
 * RecruitersRepository manages corporate partnerships by calling backend endpoints.
 * Wraps individual BaseRepository executions in Promise interfaces.
 */
export class RecruitersRepository {
  /**
   * Retrieves a list of active partner recruiters.
   * @returns {Promise<import("../types").Recruiter[]>}
   */
  async getRecruiters() {
    return new Promise((resolve, reject) => {
      new GetRecruitersRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Sends an invitation to register a recruiter account.
   * @param {object} recruiter Info parameters for the recruiter profile.
   * @returns {Promise<import("../types").Recruiter>}
   */
  async inviteRecruiter(recruiter) {
    return new Promise((resolve, reject) => {
      new InviteRecruiterRepository(recruiter)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Compiles recruiter performance averages (total, conversion rate, hires).
   * @returns {Promise<object>}
   */
  async getRecruitersStats() {
    return new Promise((resolve, reject) => {
      new GetRecruitersStatsRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }
}

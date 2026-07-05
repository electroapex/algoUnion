import { GetProgramsRepository } from "./get_programs/GetProgramsRepository.js";
import { CreateProgramRepository } from "./create_program/CreateProgramRepository.js";
import { DeleteProgramRepository } from "./delete_program/DeleteProgramRepository.js";
import { GetProgramsStatsRepository } from "./get_programs_stats/GetProgramsStatsRepository.js";

/**
 * ProgramsRepository executes API queries to manage internship cohorts.
 * Wraps individual BaseRepository executions in Promise interfaces.
 */
export class ProgramsRepository {
  /**
   * Retrieves all registered programs and active cohorts.
   * @param {object} params Filters and pagination params
   * @returns {Promise<any>}
   */
  async getPrograms(params) {
    return new Promise((resolve, reject) => {
      new GetProgramsRepository(params)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Registers a new internship cohort track.
   * @param {object} program Metadata settings for the cohort.
   * @returns {Promise<import("../types").Program>}
   */
  async createProgram(program) {
    return new Promise((resolve, reject) => {
      new CreateProgramRepository(program)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Deletes a program cohort from the registry.
   * @param {string} id Target program track identifier.
   * @returns {Promise<void>}
   */
  async deleteProgram(id) {
    return new Promise((resolve, reject) => {
      new DeleteProgramRepository(id)
        .addOnSuccessListener(() => resolve())
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Calculates program capacity, applicant demand ratios, and drafts.
   * @returns {Promise<object>}
   */
  async getProgramsStats() {
    return new Promise((resolve, reject) => {
      new GetProgramsStatsRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }
}

import { GetStudentsRepository } from "./get_students/GetStudentsRepository.js";
import { GetStudentByIdRepository } from "./get_student_by_id/GetStudentByIdRepository.js";
import { CreateStudentRepository } from "./create_student/CreateStudentRepository.js";
import { GetStudentsStatsRepository } from "./get_students_stats/GetStudentsStatsRepository.js";

/**
 * StudentsRepository handles internship talent pool queries by executing REST API requests.
 * Wraps individual BaseRepository executions in Promise interfaces.
 */
export class StudentsRepository {
  /**
   * Retrieves all admitted/graduated students.
   * @param {object} params Query parameters for pagination and filtering.
   * @returns {Promise<any>}
   */
  async getStudents(params = {}) {
    return new Promise((resolve, reject) => {
      new GetStudentsRepository(params)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Finds a student profile by its unique identifier.
   * @param {string} id Unique identifier of the student.
   * @returns {Promise<import("../types").Student | null>}
   */
  async getStudentById(id) {
    return new Promise((resolve, reject) => {
      new GetStudentByIdRepository(id)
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
   * Admits a new student to the database.
   * @param {object} student The student profile parameters.
   * @returns {Promise<import("../types").Student>}
   */
  async createStudent(student) {
    return new Promise((resolve, reject) => {
      new CreateStudentRepository(student)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Computes student stats (totals, graduated, average CGPA) for dashboard widget views.
   * @returns {Promise<object>}
   */
  async getStudentsStats() {
    return new Promise((resolve, reject) => {
      new GetStudentsStatsRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }
}

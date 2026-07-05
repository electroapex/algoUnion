import { GetAnnouncementsRepository } from "./get_announcements/GetAnnouncementsRepository.js";
import { CreateAnnouncementRepository } from "./create_announcement/CreateAnnouncementRepository.js";
import { GetAnnouncementsStatsRepository } from "./get_announcements_stats/GetAnnouncementsStatsRepository.js";

/**
 * AnnouncementsRepository executes API requests to manage and queue broadcasts.
 * Wraps individual BaseRepository executions in Promise interfaces.
 */
export class AnnouncementsRepository {
  /**
   * Retrieves a list of sent and scheduled system announcements.
   * @returns {Promise<import("../types").Announcement[]>}
   */
  async getAnnouncements(params = {}) {
    return new Promise((resolve, reject) => {
      new GetAnnouncementsRepository(params)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Schedules or posts a new announcement broadcast.
   * @param {object} announcement Announcement data payload.
   * @returns {Promise<import("../types").Announcement>}
   */
  async createAnnouncement(announcement) {
    return new Promise((resolve, reject) => {
      new CreateAnnouncementRepository(announcement)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Calculates overall metrics for sent broadcasts.
   * @returns {Promise<object>}
   */
  async getAnnouncementsStats() {
    return new Promise((resolve, reject) => {
      new GetAnnouncementsStatsRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }
}

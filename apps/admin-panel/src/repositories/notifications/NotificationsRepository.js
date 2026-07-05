import { GetNotificationsRepository } from "./get_notifications/GetNotificationsRepository.js";
import { MarkNotificationAsReadRepository } from "./mark_as_read/MarkNotificationAsReadRepository.js";
import { MarkAllNotificationsAsReadRepository } from "./mark_all_as_read/MarkAllNotificationsAsReadRepository.js";

/**
 * NotificationsRepository handles admin console alert logs by calling backend endpoints.
 * Wraps individual BaseRepository executions in Promise interfaces.
 */
export class NotificationsRepository {
  /**
   * Fetches active notifications from the backend.
   * @returns {Promise<import("../types").Notification[]>}
   */
  async getNotifications() {
    return new Promise((resolve, reject) => {
      new GetNotificationsRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Marks a specific notification as read.
   * @param {string} id Identifier of the notification alert.
   * @returns {Promise<import("../types").Notification>}
   */
  async markAsRead(id) {
    return new Promise((resolve, reject) => {
      new MarkNotificationAsReadRepository(id)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Marks all notifications as read.
   * @returns {Promise<void>}
   */
  async markAllAsRead() {
    return new Promise((resolve, reject) => {
      new MarkAllNotificationsAsReadRepository()
        .addOnSuccessListener(() => resolve())
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }
}

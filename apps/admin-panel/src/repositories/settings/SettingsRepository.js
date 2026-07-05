import { GetOrganizationSettingsRepository } from "./get_organization_settings/GetOrganizationSettingsRepository.js";
import { UpdateOrganizationSettingsRepository } from "./update_organization_settings/UpdateOrganizationSettingsRepository.js";
import { GetAppearanceSettingsRepository } from "./get_appearance_settings/GetAppearanceSettingsRepository.js";
import { UpdateAppearanceSettingsRepository } from "./update_appearance_settings/UpdateAppearanceSettingsRepository.js";
import { GetNotificationSettingsRepository } from "./get_notification_settings/GetNotificationSettingsRepository.js";
import { UpdateNotificationSettingRepository } from "./update_notification_setting/UpdateNotificationSettingRepository.js";
import { UpdatePasswordRepository } from "./update_password/UpdatePasswordRepository.js";
import { DeleteWorkspaceRepository } from "./delete_workspace/DeleteWorkspaceRepository.js";

/**
 * SettingsRepository manages admin profiles, email settings, and theme configuration by calling REST APIs.
 * Wraps individual BaseRepository executions in Promise interfaces.
 */
export class SettingsRepository {
  /**
   * Retrieves organization details.
   * @returns {Promise<import("../types").OrganizationSettings>}
   */
  async getOrganizationSettings() {
    return new Promise((resolve, reject) => {
      new GetOrganizationSettingsRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Updates organization details.
   * @param {import("../types").OrganizationSettings} settings The updated settings payload.
   * @returns {Promise<import("../types").OrganizationSettings>}
   */
  async updateOrganizationSettings(settings) {
    return new Promise((resolve, reject) => {
      new UpdateOrganizationSettingsRepository(settings)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Retrieves appearance preferences.
   * @returns {Promise<import("../types").AppearanceSettings>}
   */
  async getAppearanceSettings() {
    return new Promise((resolve, reject) => {
      new GetAppearanceSettingsRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Updates appearance preferences.
   * @param {import("../types").AppearanceSettings} settings The updated settings payload.
   * @returns {Promise<import("../types").AppearanceSettings>}
   */
  async updateAppearanceSettings(settings) {
    return new Promise((resolve, reject) => {
      new UpdateAppearanceSettingsRepository(settings)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Retrieves list of system email/push notification switches.
   * @returns {Promise<import("../types").NotificationSetting[]>}
   */
  async getNotificationSettings() {
    return new Promise((resolve, reject) => {
      new GetNotificationSettingsRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Toggles notification switches in settings.
   * @param {string} title Title of the notification option.
   * @param {boolean} enabled Set true to enable, false to disable.
   * @returns {Promise<import("../types").NotificationSetting>}
   */
  async updateNotificationSetting(title, enabled) {
    return new Promise((resolve, reject) => {
      new UpdateNotificationSettingRepository(title, enabled)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Updates security credentials.
   * @param {string} current The current password.
   * @param {string} newPass The new password.
   * @returns {Promise<void>}
   */
  async updatePassword(current, newPass) {
    return new Promise((resolve, reject) => {
      new UpdatePasswordRepository(current, newPass)
        .addOnSuccessListener(() => resolve())
        .addOnFailureListener((err) => {
          const errMsg =
            err.response?.data?.message ||
            err.message ||
            "Failed to update password";
          reject(new Error(errMsg));
        })
        .addOnServerExceptionListener((err) => {
          const errMsg =
            err.response?.data?.message ||
            err.message ||
            "Failed to update password";
          reject(new Error(errMsg));
        })
        .execute();
    });
  }

  /**
   * Performs workspace cleanup.
   * @returns {Promise<void>}
   */
  async deleteWorkspace() {
    return new Promise((resolve, reject) => {
      new DeleteWorkspaceRepository()
        .addOnSuccessListener(() => resolve())
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }
}

import { AnalyticsRepository } from "./analytics/AnalyticsRepository.js";
import { ApplicationsRepository } from "./applications/ApplicationsRepository.js";
import { StudentsRepository } from "./students/StudentsRepository.js";
import { InterviewsRepository } from "./interviews/InterviewsRepository.js";
import { ProgramsRepository } from "./programs/ProgramsRepository.js";
import { RecruitersRepository } from "./recruiters/RecruitersRepository.js";
import { WebsiteContentRepository } from "./website/WebsiteContentRepository.js";
import { BlogRepository } from "./blog/BlogRepository.js";
import { AnnouncementsRepository } from "./announcements/AnnouncementsRepository.js";
import { RolesRepository } from "./roles/RolesRepository.js";
import { NotificationsRepository } from "./notifications/NotificationsRepository.js";
import { SettingsRepository } from "./settings/SettingsRepository.js";

export { BaseRepository } from "./__base__/BaseRepository.js";
export const analyticsRepository = new AnalyticsRepository();
export const applicationsRepository = new ApplicationsRepository();
export const studentsRepository = new StudentsRepository();
export const interviewsRepository = new InterviewsRepository();
export const programsRepository = new ProgramsRepository();
export const recruitersRepository = new RecruitersRepository();
export const websiteContentRepository = new WebsiteContentRepository();
export const blogRepository = new BlogRepository();
export const announcementsRepository = new AnnouncementsRepository();
export const rolesRepository = new RolesRepository();
export const notificationsRepository = new NotificationsRepository();
export const settingsRepository = new SettingsRepository();

export * from "./types";

export type ApplicationStatus =
  "pending" | "shortlisted" | "interview" | "approved" | "rejected";

export interface Application {
  id: string;
  name: string;
  email: string;
  program: string;
  city: string;
  applied: string;
  status: ApplicationStatus;
  score: number;
  skills: string[];
}

export type StudentStatus = "active" | "graduated" | "on-hold";

export interface Student {
  id: string;
  name: string;
  email: string;
  university: string;
  degree: string;
  batch: string;
  status: StudentStatus;
  cgpa: number;
  skills: string[];
}

export type InterviewMode = "onsite" | "remote";
export type InterviewStatus = "scheduled" | "completed" | "cancelled";

export interface Interview {
  id: string;
  candidate_name: string;
  role: string;
  interviewer: string;
  date: string;
  time: string;
  mode: InterviewMode;
  status: InterviewStatus;
}

export type ProgramStatus = "open" | "closed" | "draft";

export interface Program {
  id: string;
  name: string;
  track: string;
  location: string;
  seats: number;
  applied: number;
  starts: string;
  duration: string;
  status: ProgramStatus;
}

export interface Recruiter {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  assigned: number;
  hired: number;
  focus: string;
}

export type PostStatus = "published" | "draft";

export interface BlogPost {
  id: string;
  title: string;
  author: string;
  category: string;
  status: PostStatus;
  views: number;
  date: string;
}

export type AnnouncementStatus = "sent" | "scheduled" | "draft";

export interface Announcement {
  id: string;
  title: string;
  audience: string;
  sent: number;
  opens: number;
  date: string;
  status: AnnouncementStatus;
}

export type NotificationType = "success" | "warning" | "info" | "user";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

export interface DashboardStatCard {
  label: string;
  value: string;
  delta: number;
  up: boolean;
  tint: "primary" | "secondary" | "accent" | "success" | "warning" | "error";
}

export interface DashboardTrend {
  day: string;
  applications: number;
  interviews: number;
}

export interface DashboardMonthly {
  month: string;
  apps: number;
}

export interface DashboardDataPoint {
  name: string;
  value: number;
}

export interface DashboardActivity {
  who: string;
  what: string;
  time: string;
  tone: "primary" | "success" | "accent" | "secondary" | "warning";
}

export interface DashboardRecentApplication {
  name: string;
  email: string;
  domain: string;
  city: string;
  status: string;
  date: string;
}

export interface DashboardSummary {
  stats: DashboardStatCard[];
  trend: DashboardTrend[];
  monthly: DashboardMonthly[];
  cities: DashboardDataPoint[];
  skills: DashboardDataPoint[];
  education: DashboardDataPoint[];
  activity: DashboardActivity[];
  recentApplications: DashboardRecentApplication[];
}

export interface FunnelStage {
  stage: string;
  value: number;
}

export interface ConversionPoint {
  month: string;
  applied: number;
  hired: number;
}

export interface TrafficPoint {
  d: number;
  visitors: number;
  signups: number;
}

export interface AnalyticsSummary {
  stats: {
    totalApplications: string;
    conversionRate: string;
    avgTimeToHire: string;
    offerAcceptance: string;
  };
  funnel: FunnelStage[];
  conversion: ConversionPoint[];
  sources: DashboardDataPoint[];
  traffic: TrafficPoint[];
}

export interface HeroSectionConfig {
  headline: string;
  subhead: string;
  cta: string;
  ctaLink: string;
  showStats: boolean;
}

export interface WebsiteSectionStatus {
  name: string;
  lastEdited: string;
  enabled: boolean;
}

export interface MediaItem {
  filename: string;
  dimensions: string;
  size: string;
}

export interface SeoMetaConfig {
  metaTitle: string;
  metaDescription: string;
  ogImageUrl: string;
}

export interface OrganizationSettings {
  name: string;
  website: string;
  contactEmail: string;
  supportEmail?: string;
  supportPhone: string;
  secondaryPhone?: string;
  officeAddress?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  googleMapsLink?: string;
  about: string;
  timezone: string;
  defaultLanguage: string;
}

export interface AppearanceSettings {
  theme: "light" | "dark" | "system";
  compactDensity: boolean;
  reduceMotion: boolean;
}

export interface NotificationSetting {
  title: string;
  desc: string;
  enabled: boolean;
}

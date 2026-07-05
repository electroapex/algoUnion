import { GetDashboardSummaryRepository } from "./get_dashboard_summary/GetDashboardSummaryRepository.js";
import { GetAnalyticsSummaryRepository } from "./get_analytics_summary/GetAnalyticsSummaryRepository.js";

/**
 * AnalyticsRepository handles pulling analytics reports from the backend endpoints.
 * Wraps individual BaseRepository executions in Promise interfaces.
 */
export class AnalyticsRepository {
  /**
   * Retrieves a summary of overview statistics, trends, and recent logs for the dashboard.
   * @returns {Promise<import("../types").DashboardSummary>}
   */
  async getDashboardSummary() {
    return new Promise((resolve, reject) => {
      new GetDashboardSummaryRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Retrieves hiring funnel ratios, conversion rates, and traffic sources.
   * @returns {Promise<import("../types").AnalyticsSummary>}
   */
  async getAnalyticsSummary() {
    return new Promise((resolve, reject) => {
      new GetAnalyticsSummaryRepository()
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }
}

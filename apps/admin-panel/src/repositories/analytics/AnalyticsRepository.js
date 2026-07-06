import { GetDashboardSummaryRepository } from "./get_dashboard_summary/GetDashboardSummaryRepository.js";
import { GetAnalyticsSummaryRepository } from "./get_analytics_summary/GetAnalyticsSummaryRepository.js";

/**
 * AnalyticsRepository handles pulling analytics reports from the backend endpoints.
 * Wraps individual BaseRepository executions in Promise interfaces.
 */
export class AnalyticsRepository {
  /**
   * Retrieves a summary of overview statistics, trends, and recent logs for the dashboard.
   * @param {Object} params - Query parameters like timeframe
   * @returns {Promise<import("../types").DashboardSummary>}
   */
  async getDashboardSummary(params = {}) {
    return new Promise((resolve, reject) => {
      new GetDashboardSummaryRepository(params)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }

  /**
   * Retrieves hiring funnel ratios, conversion rates, and traffic sources.
   * @param {Object} params - Query parameters like timeframe
   * @returns {Promise<import("../types").AnalyticsSummary>}
   */
  async getAnalyticsSummary(params = {}) {
    return new Promise((resolve, reject) => {
      new GetAnalyticsSummaryRepository(params)
        .addOnSuccessListener(resolve)
        .addOnFailureListener(reject)
        .addOnServerExceptionListener(reject)
        .execute();
    });
  }
}

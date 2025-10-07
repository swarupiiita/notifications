import { Request, Response } from 'express';
import { AnalyticsService } from '../services/analytics.service';
import { AppError } from '../middlewares/error-handler';

export class AnalyticsController {
  private analyticsService: AnalyticsService;

  constructor() {
    this.analyticsService = new AnalyticsService();
  }

  getAnalytics = async (req: Request, res: Response): Promise<void> => {
    const analytics = await this.analyticsService.getAnalytics();
    res.json(analytics);
  };

  getAlertAnalytics = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const analytics = await this.analyticsService.getAlertAnalytics(id);

    if (!analytics) {
      throw new AppError('Alert not found', 'NOT_FOUND', 404);
    }

    res.json(analytics);
  };
}

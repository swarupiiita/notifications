import { Request, Response } from 'express';
import { AlertService } from '../services/alert.service';
import { UserPreferenceService } from '../services/user-preference.service';
import { AppError } from '../middlewares/error-handler';

export class UserAlertController {
  private alertService: AlertService;
  private preferenceService: UserPreferenceService;

  constructor() {
    this.alertService = new AlertService();
    this.preferenceService = new UserPreferenceService();
  }

  getUserAlerts = async (req: Request, res: Response): Promise<void> => {
    const userId = req.query.userId as string;

    if (!userId) {
      throw new AppError('User ID is required', 'MISSING_USER_ID', 400);
    }

    const alerts = await this.alertService.getUserAlerts(userId);
    res.json(alerts);
  };

  markAlertAsRead = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const userId = req.query.userId as string;

    if (!userId) {
      throw new AppError('User ID is required', 'MISSING_USER_ID', 400);
    }

    const preference = await this.preferenceService.markAsRead(userId, id);
    res.json(preference);
  };

  markAlertAsUnread = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const userId = req.query.userId as string;

    if (!userId) {
      throw new AppError('User ID is required', 'MISSING_USER_ID', 400);
    }

    const preference = await this.preferenceService.markAsUnread(userId, id);
    res.json(preference);
  };

  snoozeAlert = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const userId = req.query.userId as string;

    if (!userId) {
      throw new AppError('User ID is required', 'MISSING_USER_ID', 400);
    }

    const preference = await this.preferenceService.snoozeAlert(userId, id);
    res.json(preference);
  };

  unsnoozeAlert = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const userId = req.query.userId as string;

    if (!userId) {
      throw new AppError('User ID is required', 'MISSING_USER_ID', 400);
    }

    const preference = await this.preferenceService.unsnoozeAlert(userId, id);
    res.json(preference);
  };

  getSnoozedAlerts = async (req: Request, res: Response): Promise<void> => {
    const userId = req.query.userId as string;

    if (!userId) {
      throw new AppError('User ID is required', 'MISSING_USER_ID', 400);
    }

    const alerts = await this.preferenceService.getSnoozedAlerts(userId);
    res.json(alerts);
  };
}

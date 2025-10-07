import { Request, Response } from 'express';
import { AlertService } from '../services/alert.service';
import { CreateAlertInput, UpdateAlertInput, AlertQuery } from '../schemas/alert.schema';
import { AppError } from '../middlewares/error-handler';

export class AdminAlertController {
  private alertService: AlertService;

  constructor() {
    this.alertService = new AlertService();
  }

  createAlert = async (req: Request, res: Response): Promise<void> => {
    const input: CreateAlertInput = req.body;
    const createdById = req.query.adminId as string;

    if (!createdById) {
      throw new AppError('Admin ID is required', 'MISSING_ADMIN_ID', 400);
    }

    const alert = await this.alertService.createAlert(input, createdById);
    res.status(201).json(alert);
  };

  getAllAlerts = async (req: Request, res: Response): Promise<void> => {
    const filters: AlertQuery = req.query;
    const alerts = await this.alertService.getAllAlerts(filters);
    res.json(alerts);
  };

  getAlertById = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const alert = await this.alertService.getAlertById(id);

    if (!alert) {
      throw new AppError('Alert not found', 'NOT_FOUND', 404);
    }

    res.json(alert);
  };

  updateAlert = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const input: UpdateAlertInput = req.body;

    const alert = await this.alertService.updateAlert(id, input);
    res.json(alert);
  };

  deleteAlert = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    await this.alertService.deleteAlert(id);
    res.status(204).send();
  };

  archiveAlert = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const alert = await this.alertService.archiveAlert(id);
    res.json(alert);
  };
}

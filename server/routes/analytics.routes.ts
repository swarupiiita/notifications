import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller';

const router = Router();

const controller = new AnalyticsController();

router.get('/', controller.getAnalytics);
router.get('/alerts/:id', controller.getAlertAnalytics);

export default router;

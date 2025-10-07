import { Router } from 'express';
import { UserAlertController } from '../controllers/user-alert.controller';
import { validateQuery } from '../middlewares/validation';
import { userQuerySchema } from '../schemas/alert.schema';

const router = Router();

const controller = new UserAlertController();

router.get('/alerts', validateQuery(userQuerySchema), controller.getUserAlerts);
router.post('/alerts/:id/read', controller.markAlertAsRead);
router.post('/alerts/:id/unread', controller.markAlertAsUnread);
router.post('/alerts/:id/snooze', controller.snoozeAlert);
router.post('/alerts/:id/unsnooze', controller.unsnoozeAlert);
router.get('/alerts/snoozed', controller.getSnoozedAlerts);

export default router;

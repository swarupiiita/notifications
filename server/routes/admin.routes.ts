import { Router } from 'express';
import { AdminAlertController } from '../controllers/admin-alert.controller';
import { AdminUserController } from '../controllers/admin-user.controller';
import { validateBody, validateQuery } from '../middlewares/validation';
import { createAlertSchema, updateAlertSchema, alertQuerySchema } from '../schemas/alert.schema';

const router = Router();

const alertController = new AdminAlertController();
const userController = new AdminUserController();

router.post('/alerts', validateBody(createAlertSchema), alertController.createAlert);
router.get('/alerts', validateQuery(alertQuerySchema), alertController.getAllAlerts);
router.get('/alerts/:id', alertController.getAlertById);
router.put('/alerts/:id', validateBody(updateAlertSchema), alertController.updateAlert);
router.delete('/alerts/:id', alertController.deleteAlert);
router.post('/alerts/:id/archive', alertController.archiveAlert);

router.get('/users', userController.getAllUsers);
router.get('/users/:id', userController.getUserById);

router.get('/teams', userController.getAllTeams);
router.get('/teams/:id', userController.getTeamById);

export default router;

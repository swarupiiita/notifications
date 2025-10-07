import 'express-async-errors';
import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from './config/database';
import { setupSwagger } from './config/swagger';
import { errorHandler } from './middlewares/error-handler';
import adminRoutes from './routes/admin.routes';
import userRoutes from './routes/user.routes';
import analyticsRoutes from './routes/analytics.routes';
import { ReminderService } from './services/reminder.service';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.use('/api/admin', adminRoutes);
app.use('/api', userRoutes);
app.use('/api/analytics', analyticsRoutes);

setupSwagger(app);

app.use(errorHandler);

const reminderService = new ReminderService();

async function startServer() {
  try {
    await connectDatabase();

    reminderService.start();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
      console.log(`API Documentation: http://localhost:${PORT}/docs`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  reminderService.stop();
  await disconnectDatabase();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  reminderService.stop();
  await disconnectDatabase();
  process.exit(0);
});

startServer();

export default app;

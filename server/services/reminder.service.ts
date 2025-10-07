import cron from 'node-cron';
import prisma from '../config/database';
import { NotificationService } from './notification.service';
import { UserPreferenceService } from './user-preference.service';
import { AlertService } from './alert.service';

export class ReminderService {
  private notificationService: NotificationService;
  private preferenceService: UserPreferenceService;
  private alertService: AlertService;
  private cronJob: cron.ScheduledTask | null = null;

  constructor() {
    this.notificationService = new NotificationService();
    this.preferenceService = new UserPreferenceService();
    this.alertService = new AlertService();
  }

  start(): void {
    this.cronJob = cron.schedule('*/10 * * * *', async () => {
      await this.processReminders();
    });

    console.log('Reminder service started - checking every 10 minutes');
  }

  stop(): void {
    if (this.cronJob) {
      this.cronJob.stop();
      console.log('Reminder service stopped');
    }
  }

  async processReminders(): Promise<void> {
    try {
      console.log('Processing reminders...');

      const now = new Date();

      const activeAlerts = await prisma.alert.findMany({
        where: {
          status: 'ACTIVE',
          startTime: { lte: now },
          OR: [{ expiryTime: null }, { expiryTime: { gt: now } }],
        },
      });

      for (const alert of activeAlerts) {
        await this.processAlertReminders(alert);
      }

      await this.resetExpiredSnoozes();

      console.log(`Processed ${activeAlerts.length} active alerts`);
    } catch (error) {
      console.error('Error processing reminders:', error);
    }
  }

  private async processAlertReminders(alert: any): Promise<void> {
    const targetUserIds = await this.alertService.getAlertTargetUsers(alert.id);

    const preferences = await prisma.userAlertPreference.findMany({
      where: {
        alertId: alert.id,
        userId: { in: targetUserIds },
      },
      include: {
        user: true,
      },
    });

    for (const pref of preferences) {
      const canReceive = await this.preferenceService.canReceiveReminder(pref.userId, alert.id);

      if (!canReceive) {
        continue;
      }

      const now = new Date();
      const lastReminder = pref.lastReminderAt;

      const shouldSendReminder =
        !lastReminder ||
        now.getTime() - lastReminder.getTime() >= alert.reminderFrequency * 60 * 1000;

      if (shouldSendReminder) {
        await this.notificationService.sendNotification(
          alert,
          pref.user,
          alert.deliveryType
        );

        await this.preferenceService.updateLastReminder(pref.userId, alert.id);

        console.log(`Sent reminder for alert ${alert.id} to user ${pref.userId}`);
      }
    }
  }

  private async resetExpiredSnoozes(): Promise<void> {
    const now = new Date();

    const expiredSnoozes = await prisma.userAlertPreference.findMany({
      where: {
        isSnoozed: true,
        snoozeUntil: { lte: now },
      },
    });

    for (const pref of expiredSnoozes) {
      await this.preferenceService.unsnoozeAlert(pref.userId, pref.alertId);
      console.log(`Reset snooze for user ${pref.userId}, alert ${pref.alertId}`);
    }
  }

  async expireAlerts(): Promise<void> {
    const now = new Date();

    const expiredAlerts = await prisma.alert.updateMany({
      where: {
        status: 'ACTIVE',
        expiryTime: { lte: now },
      },
      data: {
        status: 'EXPIRED',
      },
    });

    console.log(`Expired ${expiredAlerts.count} alerts`);
  }
}

import prisma from '../config/database';
import { NotificationStrategyFactory, NotificationPayload } from '../models/notification-strategy';
import { AlertNotifier, UserAlertObserver } from '../models/alert-observer';
import { DeliveryType, Alert, User } from '@prisma/client';

export class NotificationService {
  private strategyFactory: NotificationStrategyFactory;
  private alertNotifier: AlertNotifier;

  constructor() {
    this.strategyFactory = new NotificationStrategyFactory();
    this.alertNotifier = new AlertNotifier();
  }

  async sendNotification(
    alert: Alert,
    user: User,
    deliveryType: DeliveryType
  ): Promise<boolean> {
    const payload: NotificationPayload = {
      userId: user.id,
      alertId: alert.id,
      title: alert.title,
      message: alert.message,
      severity: alert.severity,
    };

    const strategy = this.strategyFactory.getStrategy(deliveryType);
    const success = await strategy.send(payload);

    await prisma.notificationDelivery.create({
      data: {
        alertId: alert.id,
        userId: user.id,
        deliveryType: deliveryType,
        success: success,
      },
    });

    await this.alertNotifier.notify(payload);

    return success;
  }

  async sendBulkNotifications(
    alert: Alert,
    userIds: string[],
    deliveryType: DeliveryType
  ): Promise<void> {
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
    });

    const notifications = users.map(user => this.sendNotification(alert, user, deliveryType));
    await Promise.all(notifications);
  }

  subscribeUser(userId: string, callback: (payload: NotificationPayload) => Promise<void>): void {
    const observer = new UserAlertObserver(userId, callback);
    this.alertNotifier.attach(observer);
  }

  unsubscribeUser(userId: string): void {
    const observer = new UserAlertObserver(userId, async () => {});
    this.alertNotifier.detach(observer);
  }
}

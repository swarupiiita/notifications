import { DeliveryType } from '@prisma/client';

export interface NotificationPayload {
  userId: string;
  alertId: string;
  title: string;
  message: string;
  severity: string;
}

export interface NotificationStrategy {
  send(payload: NotificationPayload): Promise<boolean>;
  getType(): DeliveryType;
}

export class InAppNotificationStrategy implements NotificationStrategy {
  async send(payload: NotificationPayload): Promise<boolean> {
    console.log(`[IN-APP] Notification sent to user ${payload.userId}: ${payload.title}`);
    return true;
  }

  getType(): DeliveryType {
    return DeliveryType.IN_APP;
  }
}

export class EmailNotificationStrategy implements NotificationStrategy {
  async send(payload: NotificationPayload): Promise<boolean> {
    console.log(`[EMAIL] Sending email to user ${payload.userId}: ${payload.title}`);
    return true;
  }

  getType(): DeliveryType {
    return DeliveryType.EMAIL;
  }
}

export class SMSNotificationStrategy implements NotificationStrategy {
  async send(payload: NotificationPayload): Promise<boolean> {
    console.log(`[SMS] Sending SMS to user ${payload.userId}: ${payload.title}`);
    return true;
  }

  getType(): DeliveryType {
    return DeliveryType.SMS;
  }
}

export class NotificationStrategyFactory {
  private strategies: Map<DeliveryType, NotificationStrategy>;

  constructor() {
    this.strategies = new Map();
    this.strategies.set(DeliveryType.IN_APP, new InAppNotificationStrategy());
    this.strategies.set(DeliveryType.EMAIL, new EmailNotificationStrategy());
    this.strategies.set(DeliveryType.SMS, new SMSNotificationStrategy());
  }

  getStrategy(type: DeliveryType): NotificationStrategy {
    const strategy = this.strategies.get(type);
    if (!strategy) {
      throw new Error(`No strategy found for delivery type: ${type}`);
    }
    return strategy;
  }

  registerStrategy(type: DeliveryType, strategy: NotificationStrategy): void {
    this.strategies.set(type, strategy);
  }
}

import { NotificationPayload } from './notification-strategy';

export interface AlertObserver {
  update(notification: NotificationPayload): Promise<void>;
  getUserId(): string;
}

export interface AlertSubject {
  attach(observer: AlertObserver): void;
  detach(observer: AlertObserver): void;
  notify(notification: NotificationPayload): Promise<void>;
}

export class UserAlertObserver implements AlertObserver {
  constructor(private userId: string, private onNotification: (payload: NotificationPayload) => Promise<void>) {}

  async update(notification: NotificationPayload): Promise<void> {
    if (notification.userId === this.userId) {
      await this.onNotification(notification);
    }
  }

  getUserId(): string {
    return this.userId;
  }
}

export class AlertNotifier implements AlertSubject {
  private observers: AlertObserver[] = [];

  attach(observer: AlertObserver): void {
    const exists = this.observers.some(o => o.getUserId() === observer.getUserId());
    if (!exists) {
      this.observers.push(observer);
    }
  }

  detach(observer: AlertObserver): void {
    this.observers = this.observers.filter(o => o.getUserId() !== observer.getUserId());
  }

  async notify(notification: NotificationPayload): Promise<void> {
    const promises = this.observers.map(observer => observer.update(notification));
    await Promise.all(promises);
  }

  getObserverCount(): number {
    return this.observers.length;
  }
}

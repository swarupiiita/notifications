import {
  InAppNotificationStrategy,
  EmailNotificationStrategy,
  SMSNotificationStrategy,
  NotificationStrategyFactory,
  NotificationPayload,
} from '../models/notification-strategy';
import { DeliveryType } from '@prisma/client';

describe('Notification Strategy Pattern', () => {
  const mockPayload: NotificationPayload = {
    userId: 'user-1',
    alertId: 'alert-1',
    title: 'Test Alert',
    message: 'Test message',
    severity: 'INFO',
  };

  describe('InAppNotificationStrategy', () => {
    it('should send in-app notification', async () => {
      const strategy = new InAppNotificationStrategy();
      const result = await strategy.send(mockPayload);
      expect(result).toBe(true);
      expect(strategy.getType()).toBe(DeliveryType.IN_APP);
    });
  });

  describe('EmailNotificationStrategy', () => {
    it('should send email notification', async () => {
      const strategy = new EmailNotificationStrategy();
      const result = await strategy.send(mockPayload);
      expect(result).toBe(true);
      expect(strategy.getType()).toBe(DeliveryType.EMAIL);
    });
  });

  describe('SMSNotificationStrategy', () => {
    it('should send SMS notification', async () => {
      const strategy = new SMSNotificationStrategy();
      const result = await strategy.send(mockPayload);
      expect(result).toBe(true);
      expect(strategy.getType()).toBe(DeliveryType.SMS);
    });
  });

  describe('NotificationStrategyFactory', () => {
    it('should return correct strategy for delivery type', () => {
      const factory = new NotificationStrategyFactory();

      const inAppStrategy = factory.getStrategy(DeliveryType.IN_APP);
      expect(inAppStrategy).toBeInstanceOf(InAppNotificationStrategy);

      const emailStrategy = factory.getStrategy(DeliveryType.EMAIL);
      expect(emailStrategy).toBeInstanceOf(EmailNotificationStrategy);

      const smsStrategy = factory.getStrategy(DeliveryType.SMS);
      expect(smsStrategy).toBeInstanceOf(SMSNotificationStrategy);
    });

    it('should allow registering custom strategies', () => {
      const factory = new NotificationStrategyFactory();
      const customStrategy = new InAppNotificationStrategy();

      factory.registerStrategy(DeliveryType.IN_APP, customStrategy);
      const strategy = factory.getStrategy(DeliveryType.IN_APP);

      expect(strategy).toBe(customStrategy);
    });
  });
});

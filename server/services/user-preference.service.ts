import prisma from '../config/database';
import { UserAlertPreference } from '@prisma/client';
import { AlertPreferenceContext } from '../models/alert-preference-state';
import { AppError } from '../middlewares/error-handler';

export class UserPreferenceService {
  async getOrCreatePreference(userId: string, alertId: string): Promise<UserAlertPreference> {
    let preference = await prisma.userAlertPreference.findUnique({
      where: {
        userId_alertId: { userId, alertId },
      },
    });

    if (!preference) {
      preference = await prisma.userAlertPreference.create({
        data: {
          userId,
          alertId,
          isRead: false,
          isSnoozed: false,
        },
      });
    }

    return preference;
  }

  async markAsRead(userId: string, alertId: string): Promise<UserAlertPreference> {
    const preference = await this.getOrCreatePreference(userId, alertId);

    const context = new AlertPreferenceContext(
      preference.isRead,
      preference.isSnoozed,
      preference.snoozeUntil || undefined
    );

    context.markAsRead();

    return await prisma.userAlertPreference.update({
      where: { id: preference.id },
      data: { isRead: true, updatedAt: new Date() },
    });
  }

  async markAsUnread(userId: string, alertId: string): Promise<UserAlertPreference> {
    const preference = await this.getOrCreatePreference(userId, alertId);

    const context = new AlertPreferenceContext(
      preference.isRead,
      preference.isSnoozed,
      preference.snoozeUntil || undefined
    );

    context.markAsUnread();

    return await prisma.userAlertPreference.update({
      where: { id: preference.id },
      data: { isRead: false, updatedAt: new Date() },
    });
  }

  async snoozeAlert(userId: string, alertId: string): Promise<UserAlertPreference> {
    const preference = await this.getOrCreatePreference(userId, alertId);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const context = new AlertPreferenceContext(
      preference.isRead,
      preference.isSnoozed,
      preference.snoozeUntil || undefined
    );

    context.snooze(endOfDay);

    return await prisma.userAlertPreference.update({
      where: { id: preference.id },
      data: {
        isSnoozed: true,
        snoozeUntil: endOfDay,
        updatedAt: new Date(),
      },
    });
  }

  async unsnoozeAlert(userId: string, alertId: string): Promise<UserAlertPreference> {
    const preference = await this.getOrCreatePreference(userId, alertId);

    const context = new AlertPreferenceContext(
      preference.isRead,
      preference.isSnoozed,
      preference.snoozeUntil || undefined
    );

    context.unsnooze();

    return await prisma.userAlertPreference.update({
      where: { id: preference.id },
      data: {
        isSnoozed: false,
        snoozeUntil: null,
        updatedAt: new Date(),
      },
    });
  }

  async canReceiveReminder(userId: string, alertId: string): Promise<boolean> {
    const preference = await this.getOrCreatePreference(userId, alertId);

    const context = new AlertPreferenceContext(
      preference.isRead,
      preference.isSnoozed,
      preference.snoozeUntil || undefined
    );

    return context.canReceiveReminder();
  }

  async updateLastReminder(userId: string, alertId: string): Promise<void> {
    const preference = await this.getOrCreatePreference(userId, alertId);

    await prisma.userAlertPreference.update({
      where: { id: preference.id },
      data: { lastReminderAt: new Date() },
    });
  }

  async getSnoozedAlerts(userId: string): Promise<UserAlertPreference[]> {
    return await prisma.userAlertPreference.findMany({
      where: {
        userId,
        isSnoozed: true,
      },
      include: {
        alert: true,
      },
    });
  }
}

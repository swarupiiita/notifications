import prisma from '../config/database';
import { Alert, AlertStatus, Prisma } from '@prisma/client';
import { CreateAlertInput, UpdateAlertInput } from '../schemas/alert.schema';
import { AppError } from '../middlewares/error-handler';
import { NotificationService } from './notification.service';

export class AlertService {
  private notificationService: NotificationService;

  constructor() {
    this.notificationService = new NotificationService();
  }

  async createAlert(input: CreateAlertInput, createdById: string): Promise<Alert> {
    const alert = await prisma.alert.create({
      data: {
        title: input.title,
        message: input.message,
        severity: input.severity,
        deliveryType: input.deliveryType || 'IN_APP',
        reminderFrequency: input.reminderFrequency || 120,
        startTime: new Date(input.startTime),
        expiryTime: input.expiryTime ? new Date(input.expiryTime) : null,
        status: 'ACTIVE',
        createdById: createdById,
      },
    });

    await this.setupVisibility(alert.id, input.visibility);
    await this.initializeUserPreferences(alert);

    return alert;
  }

  private async setupVisibility(
    alertId: string,
    visibility: CreateAlertInput['visibility']
  ): Promise<void> {
    if (visibility.scope === 'ORGANIZATION') {
      await prisma.organizationAlert.create({
        data: { alertId },
      });
    } else if (visibility.scope === 'TEAM' && visibility.teamIds) {
      const teamAlerts = visibility.teamIds.map(teamId => ({
        alertId,
        teamId,
      }));
      await prisma.teamAlert.createMany({
        data: teamAlerts,
      });
    } else if (visibility.scope === 'USER' && visibility.userIds) {
      const userAlerts = visibility.userIds.map(userId => ({
        alertId,
        userId,
      }));
      await prisma.userAlert.createMany({
        data: userAlerts,
      });
    }
  }

  private async initializeUserPreferences(alert: Alert): Promise<void> {
    const userIds = await this.getAlertTargetUsers(alert.id);

    const preferences = userIds.map(userId => ({
      userId,
      alertId: alert.id,
      isRead: false,
      isSnoozed: false,
    }));

    await prisma.userAlertPreference.createMany({
      data: preferences,
      skipDuplicates: true,
    });

    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
    });

    for (const user of users) {
      await this.notificationService.sendNotification(alert, user, alert.deliveryType);
    }
  }

  async getAlertTargetUsers(alertId: string): Promise<string[]> {
    const orgAlert = await prisma.organizationAlert.findUnique({
      where: { alertId },
    });

    if (orgAlert) {
      const users = await prisma.user.findMany({ select: { id: true } });
      return users.map(u => u.id);
    }

    const teamAlerts = await prisma.teamAlert.findMany({
      where: { alertId },
      include: { team: { include: { users: { select: { id: true } } } } },
    });

    if (teamAlerts.length > 0) {
      const userIds = new Set<string>();
      teamAlerts.forEach(ta => {
        ta.team.users.forEach(u => userIds.add(u.id));
      });
      return Array.from(userIds);
    }

    const userAlerts = await prisma.userAlert.findMany({
      where: { alertId },
      select: { userId: true },
    });

    return userAlerts.map(ua => ua.userId);
  }

  async updateAlert(id: string, input: UpdateAlertInput): Promise<Alert> {
    const updateData: Prisma.AlertUpdateInput = {};

    if (input.title) updateData.title = input.title;
    if (input.message) updateData.message = input.message;
    if (input.severity) updateData.severity = input.severity;
    if (input.deliveryType) updateData.deliveryType = input.deliveryType;
    if (input.reminderFrequency) updateData.reminderFrequency = input.reminderFrequency;
    if (input.startTime) updateData.startTime = new Date(input.startTime);
    if (input.expiryTime !== undefined) {
      updateData.expiryTime = input.expiryTime ? new Date(input.expiryTime) : null;
    }
    if (input.status) updateData.status = input.status;

    return await prisma.alert.update({
      where: { id },
      data: updateData,
    });
  }

  async archiveAlert(id: string): Promise<Alert> {
    return await prisma.alert.update({
      where: { id },
      data: { status: 'ARCHIVED' },
    });
  }

  async deleteAlert(id: string): Promise<void> {
    await prisma.alert.delete({
      where: { id },
    });
  }

  async getAlertById(id: string): Promise<Alert | null> {
    return await prisma.alert.findUnique({
      where: { id },
    });
  }

  async getAllAlerts(filters?: { status?: AlertStatus; severity?: string }): Promise<Alert[]> {
    const where: Prisma.AlertWhereInput = {};

    if (filters?.status) where.status = filters.status;
    if (filters?.severity) where.severity = filters.severity as any;

    return await prisma.alert.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUserAlerts(userId: string): Promise<any[]> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { team: true },
    });

    if (!user) {
      throw new AppError('User not found', 'NOT_FOUND', 404);
    }

    const now = new Date();

    const orgAlerts = await prisma.alert.findMany({
      where: {
        organizationAlert: { isNot: null },
        status: 'ACTIVE',
        startTime: { lte: now },
        OR: [{ expiryTime: null }, { expiryTime: { gt: now } }],
      },
      include: {
        userPreferences: {
          where: { userId },
        },
      },
    });

    let teamAlerts: any[] = [];
    if (user.teamId) {
      teamAlerts = await prisma.alert.findMany({
        where: {
          teamAlerts: { some: { teamId: user.teamId } },
          status: 'ACTIVE',
          startTime: { lte: now },
          OR: [{ expiryTime: null }, { expiryTime: { gt: now } }],
        },
        include: {
          userPreferences: {
            where: { userId },
          },
        },
      });
    }

    const userAlerts = await prisma.alert.findMany({
      where: {
        userAlerts: { some: { userId } },
        status: 'ACTIVE',
        startTime: { lte: now },
        OR: [{ expiryTime: null }, { expiryTime: { gt: now } }],
      },
      include: {
        userPreferences: {
          where: { userId },
        },
      },
    });

    const allAlerts = [...orgAlerts, ...teamAlerts, ...userAlerts];
    const uniqueAlerts = Array.from(
      new Map(allAlerts.map(alert => [alert.id, alert])).values()
    );

    return uniqueAlerts.map(alert => ({
      ...alert,
      preference: alert.userPreferences[0] || null,
    }));
  }
}

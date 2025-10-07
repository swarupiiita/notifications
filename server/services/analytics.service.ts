import prisma from '../config/database';

export interface AnalyticsData {
  totalAlerts: number;
  activeAlerts: number;
  expiredAlerts: number;
  archivedAlerts: number;
  totalDelivered: number;
  totalRead: number;
  totalSnoozed: number;
  bySeverity: {
    INFO: number;
    WARNING: number;
    CRITICAL: number;
  };
  byDeliveryType: {
    IN_APP: number;
    EMAIL: number;
    SMS: number;
  };
  averageReadRate: number;
  averageSnoozeRate: number;
}

export class AnalyticsService {
  async getAnalytics(): Promise<AnalyticsData> {
    const [
      totalAlerts,
      activeAlerts,
      expiredAlerts,
      archivedAlerts,
      totalDelivered,
      preferences,
      severityCounts,
      deliveryTypeCounts,
    ] = await Promise.all([
      prisma.alert.count(),
      prisma.alert.count({ where: { status: 'ACTIVE' } }),
      prisma.alert.count({ where: { status: 'EXPIRED' } }),
      prisma.alert.count({ where: { status: 'ARCHIVED' } }),
      prisma.notificationDelivery.count(),
      prisma.userAlertPreference.findMany(),
      this.getSeverityCounts(),
      this.getDeliveryTypeCounts(),
    ]);

    const totalRead = preferences.filter(p => p.isRead).length;
    const totalSnoozed = preferences.filter(p => p.isSnoozed).length;

    const averageReadRate =
      preferences.length > 0 ? (totalRead / preferences.length) * 100 : 0;
    const averageSnoozeRate =
      preferences.length > 0 ? (totalSnoozed / preferences.length) * 100 : 0;

    return {
      totalAlerts,
      activeAlerts,
      expiredAlerts,
      archivedAlerts,
      totalDelivered,
      totalRead,
      totalSnoozed,
      bySeverity: severityCounts,
      byDeliveryType: deliveryTypeCounts,
      averageReadRate: Math.round(averageReadRate * 100) / 100,
      averageSnoozeRate: Math.round(averageSnoozeRate * 100) / 100,
    };
  }

  private async getSeverityCounts(): Promise<{
    INFO: number;
    WARNING: number;
    CRITICAL: number;
  }> {
    const [info, warning, critical] = await Promise.all([
      prisma.alert.count({ where: { severity: 'INFO' } }),
      prisma.alert.count({ where: { severity: 'WARNING' } }),
      prisma.alert.count({ where: { severity: 'CRITICAL' } }),
    ]);

    return { INFO: info, WARNING: warning, CRITICAL: critical };
  }

  private async getDeliveryTypeCounts(): Promise<{
    IN_APP: number;
    EMAIL: number;
    SMS: number;
  }> {
    const [inApp, email, sms] = await Promise.all([
      prisma.notificationDelivery.count({ where: { deliveryType: 'IN_APP' } }),
      prisma.notificationDelivery.count({ where: { deliveryType: 'EMAIL' } }),
      prisma.notificationDelivery.count({ where: { deliveryType: 'SMS' } }),
    ]);

    return { IN_APP: inApp, EMAIL: email, SMS: sms };
  }

  async getAlertAnalytics(alertId: string): Promise<any> {
    const [alert, deliveries, preferences] = await Promise.all([
      prisma.alert.findUnique({ where: { id: alertId } }),
      prisma.notificationDelivery.count({ where: { alertId } }),
      prisma.userAlertPreference.findMany({ where: { alertId } }),
    ]);

    if (!alert) {
      return null;
    }

    const readCount = preferences.filter(p => p.isRead).length;
    const snoozedCount = preferences.filter(p => p.isSnoozed).length;

    return {
      alert,
      totalDeliveries: deliveries,
      totalUsers: preferences.length,
      readCount,
      snoozedCount,
      readRate: preferences.length > 0 ? (readCount / preferences.length) * 100 : 0,
      snoozeRate: preferences.length > 0 ? (snoozedCount / preferences.length) * 100 : 0,
    };
  }
}

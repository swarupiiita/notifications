import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  await prisma.team.createMany({
    data: [
      { id: '550e8400-e29b-41d4-a716-446655440001', name: 'Engineering' },
      { id: '550e8400-e29b-41d4-a716-446655440002', name: 'Marketing' },
      { id: '550e8400-e29b-41d4-a716-446655440003', name: 'Sales' },
      { id: '550e8400-e29b-41d4-a716-446655440004', name: 'Support' },
    ],
    skipDuplicates: true,
  });

  console.log('Teams created');

  await prisma.user.createMany({
    data: [
      {
        id: '650e8400-e29b-41d4-a716-446655440001',
        email: 'admin@example.com',
        name: 'Admin User',
        isAdmin: true,
        teamId: null,
      },
      {
        id: '650e8400-e29b-41d4-a716-446655440002',
        email: 'john.doe@example.com',
        name: 'John Doe',
        isAdmin: false,
        teamId: '550e8400-e29b-41d4-a716-446655440001',
      },
      {
        id: '650e8400-e29b-41d4-a716-446655440003',
        email: 'jane.smith@example.com',
        name: 'Jane Smith',
        isAdmin: false,
        teamId: '550e8400-e29b-41d4-a716-446655440001',
      },
      {
        id: '650e8400-e29b-41d4-a716-446655440004',
        email: 'bob.wilson@example.com',
        name: 'Bob Wilson',
        isAdmin: false,
        teamId: '550e8400-e29b-41d4-a716-446655440002',
      },
      {
        id: '650e8400-e29b-41d4-a716-446655440005',
        email: 'alice.johnson@example.com',
        name: 'Alice Johnson',
        isAdmin: false,
        teamId: '550e8400-e29b-41d4-a716-446655440003',
      },
      {
        id: '650e8400-e29b-41d4-a716-446655440006',
        email: 'charlie.brown@example.com',
        name: 'Charlie Brown',
        isAdmin: false,
        teamId: '550e8400-e29b-41d4-a716-446655440004',
      },
    ],
    skipDuplicates: true,
  });

  console.log('Users created');

  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const alert1 = await prisma.alert.upsert({
    where: { id: '750e8400-e29b-41d4-a716-446655440001' },
    update: {},
    create: {
      id: '750e8400-e29b-41d4-a716-446655440001',
      title: 'System Maintenance Scheduled',
      message:
        'Our systems will undergo scheduled maintenance on Saturday from 2 AM to 6 AM EST. During this time, some services may be unavailable.',
      severity: 'INFO',
      deliveryType: 'IN_APP',
      reminderFrequency: 120,
      startTime: now,
      expiryTime: nextWeek,
      status: 'ACTIVE',
      createdById: '650e8400-e29b-41d4-a716-446655440001',
    },
  });

  await prisma.organizationAlert.upsert({
    where: { alertId: alert1.id },
    update: {},
    create: { alertId: alert1.id },
  });

  console.log('Organization-wide alert created');

  const alert2 = await prisma.alert.upsert({
    where: { id: '750e8400-e29b-41d4-a716-446655440002' },
    update: {},
    create: {
      id: '750e8400-e29b-41d4-a716-446655440002',
      title: 'Critical Security Update Required',
      message:
        'A critical security vulnerability has been identified. Please update your password immediately and enable two-factor authentication.',
      severity: 'CRITICAL',
      deliveryType: 'IN_APP',
      reminderFrequency: 120,
      startTime: now,
      expiryTime: tomorrow,
      status: 'ACTIVE',
      createdById: '650e8400-e29b-41d4-a716-446655440001',
    },
  });

  await prisma.teamAlert.upsert({
    where: {
      alertId_teamId: {
        alertId: alert2.id,
        teamId: '550e8400-e29b-41d4-a716-446655440001',
      },
    },
    update: {},
    create: {
      alertId: alert2.id,
      teamId: '550e8400-e29b-41d4-a716-446655440001',
    },
  });

  console.log('Team-specific alert created');

  const alert3 = await prisma.alert.upsert({
    where: { id: '750e8400-e29b-41d4-a716-446655440003' },
    update: {},
    create: {
      id: '750e8400-e29b-41d4-a716-446655440003',
      title: 'New Feature Release',
      message:
        'We are excited to announce the release of our new dashboard feature. Check it out in the admin panel!',
      severity: 'INFO',
      deliveryType: 'IN_APP',
      reminderFrequency: 120,
      startTime: now,
      expiryTime: nextWeek,
      status: 'ACTIVE',
      createdById: '650e8400-e29b-41d4-a716-446655440001',
    },
  });

  await prisma.userAlert.upsert({
    where: {
      alertId_userId: {
        alertId: alert3.id,
        userId: '650e8400-e29b-41d4-a716-446655440002',
      },
    },
    update: {},
    create: {
      alertId: alert3.id,
      userId: '650e8400-e29b-41d4-a716-446655440002',
    },
  });

  console.log('User-specific alert created');

  const alert4 = await prisma.alert.upsert({
    where: { id: '750e8400-e29b-41d4-a716-446655440004' },
    update: {},
    create: {
      id: '750e8400-e29b-41d4-a716-446655440004',
      title: 'Performance Degradation Warning',
      message:
        'We are experiencing higher than normal load on our systems. Response times may be slower than usual.',
      severity: 'WARNING',
      deliveryType: 'IN_APP',
      reminderFrequency: 120,
      startTime: now,
      expiryTime: tomorrow,
      status: 'ACTIVE',
      createdById: '650e8400-e29b-41d4-a716-446655440001',
    },
  });

  await prisma.organizationAlert.upsert({
    where: { alertId: alert4.id },
    update: {},
    create: { alertId: alert4.id },
  });

  console.log('Warning alert created');

  const allUsers = await prisma.user.findMany();
  const allAlerts = [alert1, alert2, alert3, alert4];

  for (const alert of allAlerts) {
    const targetUserIds = await getAlertTargetUsers(alert.id);

    for (const userId of targetUserIds) {
      await prisma.userAlertPreference.upsert({
        where: {
          userId_alertId: { userId, alertId: alert.id },
        },
        update: {},
        create: {
          userId,
          alertId: alert.id,
          isRead: false,
          isSnoozed: false,
        },
      });

      await prisma.notificationDelivery.create({
        data: {
          alertId: alert.id,
          userId: userId,
          deliveryType: alert.deliveryType,
          success: true,
        },
      });
    }
  }

  console.log('User preferences and notification deliveries created');

  await prisma.userAlertPreference.update({
    where: {
      userId_alertId: {
        userId: '650e8400-e29b-41d4-a716-446655440002',
        alertId: alert1.id,
      },
    },
    data: { isRead: true },
  });

  console.log('Sample data seeding completed successfully');
}

async function getAlertTargetUsers(alertId: string): Promise<string[]> {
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

main()
  .catch(e => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

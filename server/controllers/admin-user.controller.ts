import { Request, Response } from 'express';
import prisma from '../config/database';

export class AdminUserController {
  getAllUsers = async (req: Request, res: Response): Promise<void> => {
    const users = await prisma.user.findMany({
      include: {
        team: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(users);
  };

  getUserById = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        team: true,
      },
    });

    if (!user) {
      res.status(404).json({ message: 'User not found', code: 'NOT_FOUND' });
      return;
    }

    res.json(user);
  };

  getAllTeams = async (req: Request, res: Response): Promise<void> => {
    const teams = await prisma.team.findMany({
      include: {
        _count: {
          select: { users: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(teams);
  };

  getTeamById = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const team = await prisma.team.findUnique({
      where: { id },
      include: {
        users: true,
      },
    });

    if (!team) {
      res.status(404).json({ message: 'Team not found', code: 'NOT_FOUND' });
      return;
    }

    res.json(team);
  };
}

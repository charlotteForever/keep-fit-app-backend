import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

type DateRangeArgs = { date?: string; range?: 'day' | 'week' };

@Injectable()
export class InternalAiToolsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDietSummary(userId: string, args: DateRangeArgs = {}) {
    const { startDate, endDate, targetDate } = this.resolveRange(args);
    const records = await this.prisma.healthRecord.findMany({
      where: {
        userId,
        type: 'diet',
        date: { gte: startDate, lte: endDate },
      },
      orderBy: { date: 'desc' },
    });

    const confirmed = records.filter((r: any) => r.valueJson?.status === 'confirmed');
    const totalCalories = confirmed.reduce((sum: number, r: any) => sum + (r.valueJson?.total?.calories || 0), 0);
    const totalProtein = confirmed.reduce((sum: number, r: any) => sum + (r.valueJson?.total?.protein || 0), 0);

    return {
      range: args.range || 'day',
      date: targetDate.toISOString().split('T')[0],
      totalCalories,
      totalProtein: Math.round(totalProtein * 10) / 10,
      recordCount: confirmed.length,
      records: confirmed.map((r: any) => ({
        mealType: r.valueJson?.mealType,
        calories: r.valueJson?.total?.calories || 0,
        items: (r.valueJson?.items || []).map((i: any) => i.name),
      })),
    };
  }

  async getWorkoutSummary(userId: string, args: DateRangeArgs = {}) {
    const { startDate, endDate, targetDate } = this.resolveRange(args);
    const records = await this.prisma.healthRecord.findMany({
      where: {
        userId,
        type: 'workout',
        date: { gte: startDate, lte: endDate },
      },
      orderBy: { date: 'desc' },
    });

    const totalMinutes = records.reduce((sum: number, r: any) => sum + (r.valueJson?.duration || 0), 0);

    return {
      range: args.range || 'day',
      date: targetDate.toISOString().split('T')[0],
      totalMinutes,
      recordCount: records.length,
      records: records.map((r: any) => ({
        type: r.valueJson?.type,
        duration: r.valueJson?.duration,
        intensity: r.valueJson?.intensity,
      })),
    };
  }

  async generateWorkoutPlan(userId: string, args: any = {}) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const goal = args.goal || user?.goalType || 'maintain';
    const daysPerWeek = Math.max(1, Math.min(7, Number(args.daysPerWeek || 3)));
    const fitnessLevel = args.fitnessLevel || 'beginner';

    return {
      goal,
      daysPerWeek,
      fitnessLevel,
      generated: true,
      plan: [
        { day: 1, focus: 'cardio', duration: 30 },
        { day: 2, focus: 'strength', duration: 40 },
        { day: 3, focus: 'recovery', duration: 20 },
      ].slice(0, daysPerWeek),
    };
  }

  private resolveRange(args: DateRangeArgs) {
    const targetDate = args.date ? new Date(args.date) : new Date();
    targetDate.setHours(0, 0, 0, 0);
    const startDate = new Date(targetDate);
    if (args.range === 'week') {
      startDate.setDate(startDate.getDate() - 6);
    }
    const endDate = new Date(targetDate);
    endDate.setHours(23, 59, 59, 999);
    return { startDate, endDate, targetDate };
  }
}

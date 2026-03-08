import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class ToolExecutorService {
  constructor(private prisma: PrismaService) {}

  async execute(toolName: string, args: any, userId: string): Promise<any> {
    switch (toolName) {
      case 'get_diet_records':
        return this.getDietRecords(userId, args);
      case 'get_workout_records':
        return this.getWorkoutRecords(userId, args);
      case 'generate_workout_plan':
        return this.generateWorkoutPlan(args);
      default:
        return { error: `Unknown tool: ${toolName}` };
    }
  }

  private async getDietRecords(userId: string, args: { date?: string; range?: string }) {
    const { date, range = 'day' } = args;
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    let startDate = new Date(targetDate);
    if (range === 'week') {
      startDate.setDate(startDate.getDate() - 6);
    }

    const endDate = new Date(targetDate);
    endDate.setHours(23, 59, 59, 999);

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
      range,
      date: targetDate.toISOString().split('T')[0],
      totalCalories,
      totalProtein: Math.round(totalProtein * 10) / 10,
      recordCount: confirmed.length,
      records: confirmed.map((r: any) => ({
        mealType: r.valueJson?.mealType,
        calories: r.valueJson?.total?.calories,
        items: r.valueJson?.items?.map((i: any) => i.name),
      })),
    };
  }

  private async getWorkoutRecords(userId: string, args: { date?: string; range?: string }) {
    const { date, range = 'day' } = args;
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    let startDate = new Date(targetDate);
    if (range === 'week') {
      startDate.setDate(startDate.getDate() - 6);
    }

    const endDate = new Date(targetDate);
    endDate.setHours(23, 59, 59, 999);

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
      range,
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

  private generateWorkoutPlan(args: { goal?: string; daysPerWeek?: number; fitnessLevel?: string }) {
    const { goal = '综合健身', daysPerWeek = 3, fitnessLevel = 'beginner' } = args;
    // 实际项目中这里可以调用 LLM 生成更详细的计划
    // 目前返回结构化数据供 LLM 组织语言输出
    return {
      goal,
      daysPerWeek,
      fitnessLevel,
      generated: true,
      note: '计划已生成，请根据用户具体情况用自然语言描述训练计划',
    };
  }
}

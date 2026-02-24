import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getDashboard(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get today's state
    const dailyState = await this.prisma.dailyState.findUnique({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
    });

    // Get user profile for goals
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    // Get today's records
    const records = await this.prisma.healthRecord.findMany({
      where: {
        userId,
        date: today,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate goals (simplified)
    const calorieGoal = this.calculateCalorieGoal(user);
    const proteinGoal = this.calculateProteinGoal(user);

    return {
      date: today,
      calories: {
        current: dailyState?.calorieTotal || 0,
        goal: calorieGoal,
        percentage: Math.round(((dailyState?.calorieTotal || 0) / calorieGoal) * 100),
      },
      protein: {
        current: Number(dailyState?.proteinTotal) || 0,
        goal: proteinGoal,
        percentage: Math.round(((Number(dailyState?.proteinTotal) || 0) / proteinGoal) * 100),
      },
      workout: {
        minutes: dailyState?.workoutMinutes || 0,
        goal: 30,
      },
      score: dailyState?.score || 0,
      aiRecommendation: this.generateRecommendation(dailyState, calorieGoal, proteinGoal),
      recentRecords: records.slice(0, 5),
    };
  }

  async getWeeklyTrend(userId: string) {
    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const states = await this.prisma.dailyState.findMany({
      where: {
        userId,
        date: {
          gte: sevenDaysAgo,
          lte: today,
        },
      },
      orderBy: { date: 'asc' },
    });

    return {
      period: 'week',
      data: states.map((state) => ({
        date: state.date,
        calories: state.calorieTotal,
        protein: state.proteinTotal,
        workout: state.workoutMinutes,
        score: state.score,
      })),
    };
  }

  async getMonthlyTrend(userId: string) {
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const states = await this.prisma.dailyState.findMany({
      where: {
        userId,
        date: {
          gte: thirtyDaysAgo,
          lte: today,
        },
      },
      orderBy: { date: 'asc' },
    });

    return {
      period: 'month',
      data: states.map((state) => ({
        date: state.date,
        calories: state.calorieTotal,
        protein: state.proteinTotal,
        workout: state.workoutMinutes,
        score: state.score,
      })),
    };
  }

  private calculateCalorieGoal(user: any): number {
    // Simplified BMR calculation (Harris-Benedict)
    if (!user.weight || !user.height || !user.age) {
      return 2000; // Default
    }

    let bmr: number;
    if (user.gender === 'male') {
      bmr = 88.362 + 13.397 * user.weight + 4.799 * user.height - 5.677 * user.age;
    } else {
      bmr = 447.593 + 9.247 * user.weight + 3.098 * user.height - 4.33 * user.age;
    }

    // Apply activity factor (assuming moderate activity)
    const tdee = bmr * 1.55;

    // Adjust based on goal
    switch (user.goalType) {
      case 'lose_weight':
        return Math.round(tdee - 500);
      case 'gain_muscle':
        return Math.round(tdee + 300);
      default:
        return Math.round(tdee);
    }
  }

  private calculateProteinGoal(user: any): number {
    if (!user.weight) {
      return 60; // Default
    }

    // 1.6-2.2g per kg for muscle gain, 1.2-1.6g for maintenance
    const multiplier = user.goalType === 'gain_muscle' ? 2.0 : 1.4;
    return Math.round(user.weight * multiplier);
  }

  private generateRecommendation(dailyState: any, calorieGoal: number, proteinGoal: number): string {
    if (!dailyState) {
      return '今天还没有记录，开始记录你的第一餐吧！';
    }

    const caloriePercentage = (dailyState.calorieTotal / calorieGoal) * 100;
    const proteinPercentage = (dailyState.proteinTotal / proteinGoal) * 100;

    if (caloriePercentage < 50) {
      return '今天的热量摄入偏低，记得按时吃饭哦！';
    } else if (caloriePercentage > 120) {
      return '今天的热量摄入有点超标，明天可以适当控制一下。';
    } else if (proteinPercentage < 70) {
      return '蛋白质摄入不足，可以增加一些鸡蛋、鸡胸肉或豆制品。';
    } else {
      return '今天的饮食很均衡，继续保持！';
    }
  }
}

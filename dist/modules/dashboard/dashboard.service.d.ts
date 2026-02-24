import { PrismaService } from '../../prisma/prisma.service';
export declare class DashboardService {
    private prisma;
    constructor(prisma: PrismaService);
    getDashboard(userId: string): Promise<{
        date: Date;
        calories: {
            current: number;
            goal: number;
            percentage: number;
        };
        protein: {
            current: number;
            goal: number;
            percentage: number;
        };
        workout: {
            minutes: number;
            goal: number;
        };
        score: number;
        aiRecommendation: string;
        recentRecords: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            type: string;
            date: Date;
            valueJson: import("@prisma/client/runtime/library").JsonValue;
            userId: string;
        }[];
    }>;
    getWeeklyTrend(userId: string): Promise<{
        period: string;
        data: {
            date: Date;
            calories: number;
            protein: import("@prisma/client/runtime/library").Decimal;
            workout: number;
            score: number;
        }[];
    }>;
    getMonthlyTrend(userId: string): Promise<{
        period: string;
        data: {
            date: Date;
            calories: number;
            protein: import("@prisma/client/runtime/library").Decimal;
            workout: number;
            score: number;
        }[];
    }>;
    private calculateCalorieGoal;
    private calculateProteinGoal;
    private generateRecommendation;
}

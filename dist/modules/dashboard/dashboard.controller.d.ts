import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private dashboardService;
    constructor(dashboardService: DashboardService);
    getDashboard(user: any): Promise<{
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
    getWeeklyTrend(user: any): Promise<{
        period: string;
        data: {
            date: Date;
            calories: number;
            protein: import("@prisma/client/runtime/library").Decimal;
            workout: number;
            score: number;
        }[];
    }>;
    getMonthlyTrend(user: any): Promise<{
        period: string;
        data: {
            date: Date;
            calories: number;
            protein: import("@prisma/client/runtime/library").Decimal;
            workout: number;
            score: number;
        }[];
    }>;
}

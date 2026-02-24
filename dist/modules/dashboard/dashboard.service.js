"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let DashboardService = class DashboardService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDashboard(userId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dailyState = await this.prisma.dailyState.findUnique({
            where: {
                userId_date: {
                    userId,
                    date: today,
                },
            },
        });
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        const records = await this.prisma.healthRecord.findMany({
            where: {
                userId,
                date: today,
            },
            orderBy: { createdAt: 'desc' },
        });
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
    async getWeeklyTrend(userId) {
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
    async getMonthlyTrend(userId) {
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
    calculateCalorieGoal(user) {
        if (!user.weight || !user.height || !user.age) {
            return 2000;
        }
        let bmr;
        if (user.gender === 'male') {
            bmr = 88.362 + 13.397 * user.weight + 4.799 * user.height - 5.677 * user.age;
        }
        else {
            bmr = 447.593 + 9.247 * user.weight + 3.098 * user.height - 4.33 * user.age;
        }
        const tdee = bmr * 1.55;
        switch (user.goalType) {
            case 'lose_weight':
                return Math.round(tdee - 500);
            case 'gain_muscle':
                return Math.round(tdee + 300);
            default:
                return Math.round(tdee);
        }
    }
    calculateProteinGoal(user) {
        if (!user.weight) {
            return 60;
        }
        const multiplier = user.goalType === 'gain_muscle' ? 2.0 : 1.4;
        return Math.round(user.weight * multiplier);
    }
    generateRecommendation(dailyState, calorieGoal, proteinGoal) {
        if (!dailyState) {
            return '今天还没有记录，开始记录你的第一餐吧！';
        }
        const caloriePercentage = (dailyState.calorieTotal / calorieGoal) * 100;
        const proteinPercentage = (dailyState.proteinTotal / proteinGoal) * 100;
        if (caloriePercentage < 50) {
            return '今天的热量摄入偏低，记得按时吃饭哦！';
        }
        else if (caloriePercentage > 120) {
            return '今天的热量摄入有点超标，明天可以适当控制一下。';
        }
        else if (proteinPercentage < 70) {
            return '蛋白质摄入不足，可以增加一些鸡蛋、鸡胸肉或豆制品。';
        }
        else {
            return '今天的饮食很均衡，继续保持！';
        }
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map
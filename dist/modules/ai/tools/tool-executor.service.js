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
exports.ToolExecutorService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
let ToolExecutorService = class ToolExecutorService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async execute(toolName, args, userId) {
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
    async getDietRecords(userId, args) {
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
        const confirmed = records.filter((r) => r.valueJson?.status === 'confirmed');
        const totalCalories = confirmed.reduce((sum, r) => sum + (r.valueJson?.total?.calories || 0), 0);
        const totalProtein = confirmed.reduce((sum, r) => sum + (r.valueJson?.total?.protein || 0), 0);
        return {
            range,
            date: targetDate.toISOString().split('T')[0],
            totalCalories,
            totalProtein: Math.round(totalProtein * 10) / 10,
            recordCount: confirmed.length,
            records: confirmed.map((r) => ({
                mealType: r.valueJson?.mealType,
                calories: r.valueJson?.total?.calories,
                items: r.valueJson?.items?.map((i) => i.name),
            })),
        };
    }
    async getWorkoutRecords(userId, args) {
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
        const totalMinutes = records.reduce((sum, r) => sum + (r.valueJson?.duration || 0), 0);
        return {
            range,
            date: targetDate.toISOString().split('T')[0],
            totalMinutes,
            recordCount: records.length,
            records: records.map((r) => ({
                type: r.valueJson?.type,
                duration: r.valueJson?.duration,
                intensity: r.valueJson?.intensity,
            })),
        };
    }
    generateWorkoutPlan(args) {
        const { goal = '综合健身', daysPerWeek = 3, fitnessLevel = 'beginner' } = args;
        return {
            goal,
            daysPerWeek,
            fitnessLevel,
            generated: true,
            note: '计划已生成，请根据用户具体情况用自然语言描述训练计划',
        };
    }
};
exports.ToolExecutorService = ToolExecutorService;
exports.ToolExecutorService = ToolExecutorService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ToolExecutorService);
//# sourceMappingURL=tool-executor.service.js.map
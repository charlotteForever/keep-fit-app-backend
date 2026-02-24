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
exports.DietService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const upload_service_1 = require("./services/upload.service");
const ocr_service_1 = require("./services/ocr.service");
const food_recognition_service_1 = require("./services/food-recognition.service");
let DietService = class DietService {
    constructor(prisma, uploadService, ocrService, foodRecognitionService) {
        this.prisma = prisma;
        this.uploadService = uploadService;
        this.ocrService = ocrService;
        this.foodRecognitionService = foodRecognitionService;
    }
    async getUploadUrl(fileName, contentType) {
        return this.uploadService.getUploadUrl(fileName, contentType);
    }
    async analyzeNutritionLabel(imageBase64) {
        const result = await this.ocrService.analyzeNutritionLabel(imageBase64);
        if (result.confidence < 40) {
            throw new common_1.BadRequestException('Unable to recognize nutrition label. Please try again or use quick mode.');
        }
        return result;
    }
    async analyzePhoto(imageBase64, referenceType) {
        const foods = await this.foodRecognitionService.recognizeFood(imageBase64, referenceType);
        return {
            foods,
            confidence: foods.length > 0 ? foods[0].probability : 0,
        };
    }
    async createRecord(userId, dto) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const record = await this.prisma.healthRecord.create({
            data: {
                userId,
                type: 'diet',
                date: today,
                valueJson: dto,
            },
        });
        if (dto.status === 'confirmed' && dto.total) {
            await this.updateDailyState(userId, today);
        }
        return record;
    }
    async updateRecord(userId, recordId, dto) {
        const existingRecord = await this.prisma.healthRecord.findFirst({
            where: { id: recordId, userId, type: 'diet' },
        });
        if (!existingRecord) {
            throw new common_1.NotFoundException('Record not found');
        }
        const updatedValue = {
            ...existingRecord.valueJson,
            ...dto,
        };
        const record = await this.prisma.healthRecord.update({
            where: { id: recordId },
            data: { valueJson: updatedValue },
        });
        if (dto.status === 'confirmed') {
            await this.updateDailyState(userId, existingRecord.date);
        }
        return record;
    }
    async getRecords(userId, startDate, endDate) {
        const where = {
            userId,
            type: 'diet',
        };
        if (startDate || endDate) {
            where.date = {};
            if (startDate)
                where.date.gte = startDate;
            if (endDate)
                where.date.lte = endDate;
        }
        return this.prisma.healthRecord.findMany({
            where,
            orderBy: { date: 'desc' },
        });
    }
    async deleteRecord(userId, recordId) {
        const record = await this.prisma.healthRecord.findFirst({
            where: { id: recordId, userId, type: 'diet' },
        });
        if (!record) {
            throw new common_1.NotFoundException('Record not found');
        }
        await this.prisma.healthRecord.delete({
            where: { id: recordId },
        });
        await this.updateDailyState(userId, record.date);
        return { success: true };
    }
    async updateDailyState(userId, date) {
        const records = await this.prisma.healthRecord.findMany({
            where: {
                userId,
                type: 'diet',
                date,
            },
        });
        const confirmedRecords = records.filter((r) => r.valueJson.status === 'confirmed');
        let calorieTotal = 0;
        let proteinTotal = 0;
        confirmedRecords.forEach((record) => {
            const data = record.valueJson;
            if (data.total) {
                calorieTotal += data.total.calories || 0;
                proteinTotal += data.total.protein || 0;
            }
        });
        await this.prisma.dailyState.upsert({
            where: {
                userId_date: {
                    userId,
                    date,
                },
            },
            create: {
                userId,
                date,
                calorieTotal,
                proteinTotal,
            },
            update: {
                calorieTotal,
                proteinTotal,
            },
        });
    }
};
exports.DietService = DietService;
exports.DietService = DietService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        upload_service_1.UploadService,
        ocr_service_1.OcrService,
        food_recognition_service_1.FoodRecognitionService])
], DietService);
//# sourceMappingURL=diet.service.js.map
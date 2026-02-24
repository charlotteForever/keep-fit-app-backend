import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from './services/upload.service';
import { OcrService } from './services/ocr.service';
import { FoodRecognitionService } from './services/food-recognition.service';
import { CreateDietRecordDto, UpdateDietRecordDto } from './dto/diet.dto';

@Injectable()
export class DietService {
  constructor(
    private prisma: PrismaService,
    private uploadService: UploadService,
    private ocrService: OcrService,
    private foodRecognitionService: FoodRecognitionService,
  ) {}

  async getUploadUrl(fileName: string, contentType: string) {
    return this.uploadService.getUploadUrl(fileName, contentType);
  }

  async analyzeNutritionLabel(imageBase64: string) {
    const result = await this.ocrService.analyzeNutritionLabel(imageBase64);

    if (result.confidence < 40) {
      throw new BadRequestException('Unable to recognize nutrition label. Please try again or use quick mode.');
    }

    return result;
  }

  async analyzePhoto(imageBase64: string, referenceType?: string) {
    const foods = await this.foodRecognitionService.recognizeFood(imageBase64, referenceType);

    return {
      foods,
      confidence: foods.length > 0 ? foods[0].probability : 0,
    };
  }

  async createRecord(userId: string, dto: CreateDietRecordDto) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Create health record
    const record = await this.prisma.healthRecord.create({
      data: {
        userId,
        type: 'diet',
        date: today,
        valueJson: dto as any,
      },
    });

    // Update daily state if status is confirmed
    if (dto.status === 'confirmed' && dto.total) {
      await this.updateDailyState(userId, today);
    }

    return record;
  }

  async updateRecord(userId: string, recordId: string, dto: UpdateDietRecordDto) {
    // Get existing record
    const existingRecord = await this.prisma.healthRecord.findFirst({
      where: { id: recordId, userId, type: 'diet' },
    });

    if (!existingRecord) {
      throw new NotFoundException('Record not found');
    }

    // Merge updates
    const updatedValue = {
      ...(existingRecord.valueJson as any),
      ...dto,
    };

    // Update record
    const record = await this.prisma.healthRecord.update({
      where: { id: recordId },
      data: { valueJson: updatedValue as any },
    });

    // Recalculate daily state if status changed to confirmed
    if (dto.status === 'confirmed') {
      await this.updateDailyState(userId, existingRecord.date);
    }

    return record;
  }

  async getRecords(userId: string, startDate?: Date, endDate?: Date) {
    const where: any = {
      userId,
      type: 'diet',
    };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = startDate;
      if (endDate) where.date.lte = endDate;
    }

    return this.prisma.healthRecord.findMany({
      where,
      orderBy: { date: 'desc' },
    });
  }

  async deleteRecord(userId: string, recordId: string) {
    const record = await this.prisma.healthRecord.findFirst({
      where: { id: recordId, userId, type: 'diet' },
    });

    if (!record) {
      throw new NotFoundException('Record not found');
    }

    await this.prisma.healthRecord.delete({
      where: { id: recordId },
    });

    // Recalculate daily state
    await this.updateDailyState(userId, record.date);

    return { success: true };
  }

  private async updateDailyState(userId: string, date: Date) {
    // Get all confirmed diet records for the day
    const records = await this.prisma.healthRecord.findMany({
      where: {
        userId,
        type: 'diet',
        date,
      },
    });

    const confirmedRecords = records.filter(
      (r: any) => r.valueJson.status === 'confirmed',
    );

    // Calculate totals
    let calorieTotal = 0;
    let proteinTotal = 0;

    confirmedRecords.forEach((record: any) => {
      const data = record.valueJson;
      if (data.total) {
        calorieTotal += data.total.calories || 0;
        proteinTotal += data.total.protein || 0;
      }
    });

    // Upsert daily state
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
}

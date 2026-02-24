import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from './services/upload.service';
import { OcrService } from './services/ocr.service';
import { FoodRecognitionService } from './services/food-recognition.service';
import { CreateDietRecordDto, UpdateDietRecordDto } from './dto/diet.dto';
export declare class DietService {
    private prisma;
    private uploadService;
    private ocrService;
    private foodRecognitionService;
    constructor(prisma: PrismaService, uploadService: UploadService, ocrService: OcrService, foodRecognitionService: FoodRecognitionService);
    getUploadUrl(fileName: string, contentType: string): Promise<{
        uploadUrl: string;
        fileUrl: string;
    }>;
    analyzeNutritionLabel(imageBase64: string): Promise<import("./services/ocr.service").OCRResult>;
    analyzePhoto(imageBase64: string, referenceType?: string): Promise<{
        foods: import("./services/food-recognition.service").FoodItem[];
        confidence: number;
    }>;
    createRecord(userId: string, dto: CreateDietRecordDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        date: Date;
        valueJson: import("@prisma/client/runtime/library").JsonValue;
        userId: string;
    }>;
    updateRecord(userId: string, recordId: string, dto: UpdateDietRecordDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        date: Date;
        valueJson: import("@prisma/client/runtime/library").JsonValue;
        userId: string;
    }>;
    getRecords(userId: string, startDate?: Date, endDate?: Date): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        date: Date;
        valueJson: import("@prisma/client/runtime/library").JsonValue;
        userId: string;
    }[]>;
    deleteRecord(userId: string, recordId: string): Promise<{
        success: boolean;
    }>;
    private updateDailyState;
}

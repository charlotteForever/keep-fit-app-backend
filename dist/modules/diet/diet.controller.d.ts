import { DietService } from './diet.service';
import { UploadImageDto, AnalyzeLabelDto, AnalyzePhotoDto, CreateDietRecordDto, UpdateDietRecordDto } from './dto/diet.dto';
export declare class DietController {
    private dietService;
    constructor(dietService: DietService);
    getUploadUrl(dto: UploadImageDto): Promise<{
        uploadUrl: string;
        fileUrl: string;
    }>;
    analyzeLabel(dto: AnalyzeLabelDto): Promise<import("./services/ocr.service").OCRResult>;
    analyzePhoto(dto: AnalyzePhotoDto): Promise<{
        foods: import("./services/food-recognition.service").FoodItem[];
        confidence: number;
    }>;
    createRecord(user: any, dto: CreateDietRecordDto): Promise<{
        id: string;
        type: string;
        date: Date;
        valueJson: import("@prisma/client/runtime/library").JsonValue;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
    }>;
    updateRecord(user: any, recordId: string, dto: UpdateDietRecordDto): Promise<{
        id: string;
        type: string;
        date: Date;
        valueJson: import("@prisma/client/runtime/library").JsonValue;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
    }>;
    getRecords(user: any, startDate?: string, endDate?: string): Promise<{
        id: string;
        type: string;
        date: Date;
        valueJson: import("@prisma/client/runtime/library").JsonValue;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
    }[]>;
    deleteRecord(user: any, recordId: string): Promise<{
        success: boolean;
    }>;
}

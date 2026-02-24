export interface OCRResult {
    confidence: number;
    nutrition: {
        calories?: number;
        protein?: number;
        fat?: number;
        carbohydrate?: number;
    };
    rawText: string;
}
export declare class OcrService {
    private apiKey;
    private secretKey;
    private accessToken;
    private tokenExpiry;
    constructor();
    analyzeNutritionLabel(imageBase64: string): Promise<OCRResult>;
    private refreshAccessToken;
    private parseNutritionText;
    private calculateConfidence;
}

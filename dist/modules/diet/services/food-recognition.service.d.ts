export interface FoodItem {
    name: string;
    probability: number;
    estimatedGrams?: number;
    caloriesPer100g?: number;
}
export declare class FoodRecognitionService {
    private apiKey;
    private secretKey;
    private accessToken;
    private tokenExpiry;
    constructor();
    recognizeFood(imageBase64: string, referenceType?: string): Promise<FoodItem[]>;
    private refreshAccessToken;
    private estimateGrams;
    private getCaloriesPerGram;
}

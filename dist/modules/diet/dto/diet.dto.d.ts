export declare class UploadImageDto {
    fileName: string;
    contentType: string;
}
export declare class AnalyzeLabelDto {
    imageBase64: string;
}
export declare class AnalyzePhotoDto {
    imageBase64: string;
    referenceType?: string;
}
export declare class CreateDietRecordDto {
    mode: string;
    status: string;
    mealType: string;
    images?: Array<{
        url: string;
    }>;
    nutritionPer100g?: {
        calories: number;
        protein?: number;
        fat?: number;
        carbohydrate?: number;
    };
    consumedGrams?: number;
    items?: Array<{
        name: string;
        grams: number;
        calories: number;
        source: string;
    }>;
    total?: {
        calories: number;
        protein?: number;
        fat?: number;
        carbohydrate?: number;
    };
    reference?: {
        type: string;
        presentInImage: boolean;
    };
    source?: string;
}
export declare class UpdateDietRecordDto {
    status?: string;
    mealType?: string;
    nutritionPer100g?: {
        calories: number;
        protein?: number;
        fat?: number;
        carbohydrate?: number;
    };
    consumedGrams?: number;
    items?: Array<{
        name: string;
        grams: number;
        calories: number;
        source: string;
    }>;
    total?: {
        calories: number;
        protein?: number;
        fat?: number;
        carbohydrate?: number;
    };
}

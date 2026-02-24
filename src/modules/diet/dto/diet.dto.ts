import { IsString, IsEnum, IsOptional, IsArray, IsObject, IsNumber } from 'class-validator';

export class UploadImageDto {
  @IsString()
  fileName: string;

  @IsString()
  contentType: string;
}

export class AnalyzeLabelDto {
  @IsString()
  imageBase64: string;
}

export class AnalyzePhotoDto {
  @IsString()
  imageBase64: string;

  @IsOptional()
  @IsEnum(['fist', 'coin'])
  referenceType?: string;
}

export class CreateDietRecordDto {
  @IsEnum(['nutrition_label', 'reference_photo', 'quick'])
  mode: string;

  @IsEnum(['pending', 'confirmed'])
  status: string;

  @IsEnum(['breakfast', 'lunch', 'dinner', 'snack'])
  mealType: string;

  @IsOptional()
  @IsArray()
  images?: Array<{ url: string }>;

  @IsOptional()
  @IsObject()
  nutritionPer100g?: {
    calories: number;
    protein?: number;
    fat?: number;
    carbohydrate?: number;
  };

  @IsOptional()
  @IsNumber()
  consumedGrams?: number;

  @IsOptional()
  @IsArray()
  items?: Array<{
    name: string;
    grams: number;
    calories: number;
    source: string;
  }>;

  @IsOptional()
  @IsObject()
  total?: {
    calories: number;
    protein?: number;
    fat?: number;
    carbohydrate?: number;
  };

  @IsOptional()
  @IsObject()
  reference?: {
    type: string;
    presentInImage: boolean;
  };

  @IsOptional()
  @IsString()
  source?: string;
}

export class UpdateDietRecordDto {
  @IsOptional()
  @IsEnum(['pending', 'confirmed'])
  status?: string;

  @IsOptional()
  @IsEnum(['breakfast', 'lunch', 'dinner', 'snack'])
  mealType?: string;

  @IsOptional()
  @IsObject()
  nutritionPer100g?: {
    calories: number;
    protein?: number;
    fat?: number;
    carbohydrate?: number;
  };

  @IsOptional()
  @IsNumber()
  consumedGrams?: number;

  @IsOptional()
  @IsArray()
  items?: Array<{
    name: string;
    grams: number;
    calories: number;
    source: string;
  }>;

  @IsOptional()
  @IsObject()
  total?: {
    calories: number;
    protein?: number;
    fat?: number;
    carbohydrate?: number;
  };
}

import { IsOptional, IsString, IsInt, IsNumber, IsEnum, IsObject } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  nickname?: string;

  @IsOptional()
  @IsInt()
  age?: number;

  @IsOptional()
  @IsEnum(['male', 'female', 'other'])
  gender?: string;

  @IsOptional()
  @IsNumber()
  height?: number;

  @IsOptional()
  @IsNumber()
  weight?: number;

  @IsOptional()
  @IsEnum(['lose_weight', 'gain_muscle', 'maintain', 'improve_health'])
  goalType?: string;
}

export class UpdateReferenceDto {
  @IsObject()
  dietReference: {
    fist?: {
      imageUrl: string;
      calibrated: boolean;
    };
    coin?: {
      imageUrl: string;
      diameterMm: number;
    };
  };
}

import { Module } from '@nestjs/common';
import { DietService } from './diet.service';
import { DietController } from './diet.controller';
import { UploadService } from './services/upload.service';
import { OcrService } from './services/ocr.service';
import { FoodRecognitionService } from './services/food-recognition.service';

@Module({
  controllers: [DietController],
  providers: [DietService, UploadService, OcrService, FoodRecognitionService],
  exports: [DietService],
})
export class DietModule {}

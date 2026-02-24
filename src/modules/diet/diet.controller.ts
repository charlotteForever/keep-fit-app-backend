import { Controller, Post, Get, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { DietService } from './diet.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import {
  UploadImageDto,
  AnalyzeLabelDto,
  AnalyzePhotoDto,
  CreateDietRecordDto,
  UpdateDietRecordDto,
} from './dto/diet.dto';

@Controller('diet')
@UseGuards(JwtAuthGuard)
export class DietController {
  constructor(private dietService: DietService) {}

  @Post('upload')
  async getUploadUrl(@Body() dto: UploadImageDto) {
    return this.dietService.getUploadUrl(dto.fileName, dto.contentType);
  }

  @Post('analyze/label')
  async analyzeLabel(@Body() dto: AnalyzeLabelDto) {
    return this.dietService.analyzeNutritionLabel(dto.imageBase64);
  }

  @Post('analyze/photo')
  async analyzePhoto(@Body() dto: AnalyzePhotoDto) {
    return this.dietService.analyzePhoto(dto.imageBase64, dto.referenceType);
  }

  @Post('record')
  async createRecord(@CurrentUser() user: any, @Body() dto: CreateDietRecordDto) {
    return this.dietService.createRecord(user.id, dto);
  }

  @Put('record/:id')
  async updateRecord(
    @CurrentUser() user: any,
    @Param('id') recordId: string,
    @Body() dto: UpdateDietRecordDto,
  ) {
    return this.dietService.updateRecord(user.id, recordId, dto);
  }

  @Get('records')
  async getRecords(
    @CurrentUser() user: any,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.dietService.getRecords(user.id, start, end);
  }

  @Delete('record/:id')
  async deleteRecord(@CurrentUser() user: any, @Param('id') recordId: string) {
    return this.dietService.deleteRecord(user.id, recordId);
  }
}

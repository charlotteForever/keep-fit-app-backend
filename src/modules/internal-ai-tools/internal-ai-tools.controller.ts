import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { InternalAiToolsService } from './internal-ai-tools.service';
import { ToolRequestDto } from './dto/tool-request.dto';
import { ServiceSignatureGuard } from './service-signature.guard';

@Controller('internal/ai-tools')
@UseGuards(ServiceSignatureGuard)
export class InternalAiToolsController {
  constructor(private readonly internalAiToolsService: InternalAiToolsService) {}

  @Post('diet-summary')
  async dietSummary(@Body() dto: ToolRequestDto) {
    const data = await this.internalAiToolsService.getDietSummary(dto.userId, dto.args || {});
    return { ok: true, data };
  }

  @Post('workout-summary')
  async workoutSummary(@Body() dto: ToolRequestDto) {
    const data = await this.internalAiToolsService.getWorkoutSummary(dto.userId, dto.args || {});
    return { ok: true, data };
  }

  @Post('workout-plan')
  async workoutPlan(@Body() dto: ToolRequestDto) {
    const data = await this.internalAiToolsService.generateWorkoutPlan(dto.userId, dto.args || {});
    return { ok: true, data };
  }
}

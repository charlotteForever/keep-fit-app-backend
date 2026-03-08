import { Controller, Post, Get, Delete, Body, Param, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { AiService } from './ai.service';
import { ChatDto } from './dto/chat.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private aiService: AiService) {}

  @Post('chat')
  async chat(@CurrentUser() user: any, @Body() dto: ChatDto, @Res() res: Response) {
    await this.aiService.chat(user.id, dto.message, dto.conversationId, res);
  }

  @Get('conversations')
  async getConversations(@CurrentUser() user: any) {
    return this.aiService.getConversations(user.id);
  }

  @Get('conversations/:id')
  async getConversationMessages(@CurrentUser() user: any, @Param('id') id: string) {
    return this.aiService.getConversationMessages(user.id, id);
  }

  @Delete('conversations/:id')
  async deleteConversation(@CurrentUser() user: any, @Param('id') id: string) {
    return this.aiService.deleteConversation(user.id, id);
  }
}

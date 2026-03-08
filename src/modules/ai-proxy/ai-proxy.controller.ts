import { Body, Controller, Delete, Get, NotFoundException, Param, Post, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AiProxyService } from './ai-proxy.service';
import { ChatDto } from './dto/chat.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiProxyController {
  constructor(private readonly aiProxyService: AiProxyService) {}

  @Post('chat')
  async chat(@CurrentUser() user: any, @Body() dto: ChatDto, @Res() res: Response) {
    await this.aiProxyService.streamChat(user, dto.message, dto.conversationId, res);
  }

  @Get('conversations')
  async getConversations(@CurrentUser() user: any) {
    return this.aiProxyService.getConversations(user.id);
  }

  @Get('conversations/:id')
  async getConversationMessages(@CurrentUser() user: any, @Param('id') id: string) {
    const messages = await this.aiProxyService.getConversationMessages(user.id, id);
    if (!messages) throw new NotFoundException('Conversation not found');
    return messages;
  }

  @Delete('conversations/:id')
  async deleteConversation(@CurrentUser() user: any, @Param('id') id: string) {
    const result = await this.aiProxyService.deleteConversation(user.id, id);
    if (!result) throw new NotFoundException('Conversation not found');
    return result;
  }
}

import { Injectable } from '@nestjs/common';
import { Response } from 'express';
import axios from 'axios';
import { randomUUID } from 'crypto';
import { signPayload } from '../../common/security/service-signature.util';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AiProxyService {
  private readonly agentBaseUrl = process.env.AGENT_BASE_URL || 'http://localhost:3100';
  private readonly serviceId = process.env.AGENT_SERVICE_ID || 'keep-fit-backend';
  private readonly sharedSecret = process.env.AGENT_SHARED_SECRET || 'dev-agent-secret';
  constructor(private readonly prisma: PrismaService) {}

  async streamChat(
    user: any,
    message: string,
    conversationId: string | undefined,
    res: Response,
  ) {
    const conversation = await this.getOrCreateConversation(user.id, conversationId, message);
    await this.prisma.aiMessage.create({
      data: { conversationId: conversation.id, role: 'user', content: message },
    });
    const history = await this.loadHistory(conversation.id);

    const traceId = randomUUID();
    const body = {
      message,
      conversationId: conversation.id,
      history,
      context: {
        userId: user.id,
        nickname: user.nickname,
        goalType: user.goalType,
        timezone: 'Asia/Shanghai',
        locale: 'zh-CN',
      },
      traceId,
    };

    const serializedBody = JSON.stringify(body);
    const path = '/v1/chat/stream';
    const timestamp = Date.now().toString();
    const nonce = randomUUID();
    const signature = signPayload(
      {
        method: 'POST',
        path,
        body: serializedBody,
        timestamp,
        nonce,
      },
      this.sharedSecret,
    );

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    let assistantText = '';
    try {
      const response = await axios.post(`${this.agentBaseUrl}${path}`, body, {
        headers: {
          'Content-Type': 'application/json',
          'x-svc-id': this.serviceId,
          'x-svc-timestamp': timestamp,
          'x-svc-nonce': nonce,
          'x-svc-signature': signature,
        },
        responseType: 'stream',
      });

      let sseBuffer = '';
      let currentEvent = '';
      response.data.on('data', (chunk: Buffer) => {
        const text = chunk.toString('utf8');
        sseBuffer += text;
        const lines = sseBuffer.split('\n');
        sseBuffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('event: ')) {
            currentEvent = line.slice(7).trim();
          } else if (line.startsWith('data: ')) {
            const raw = line.slice(6).trim();
            try {
              const payload = JSON.parse(raw);
              if (currentEvent === 'token' && typeof payload.content === 'string') {
                assistantText += payload.content;
              }
            } catch {}
          }
        }
        res.write(chunk);
      });

      response.data.on('end', async () => {
        if (assistantText) {
          await this.prisma.aiMessage.create({
            data: {
              conversationId: conversation.id,
              role: 'assistant',
              content: assistantText,
            },
          });
        }
        res.end();
      });

      response.data.on('error', () => {
        res.write(`event: error\ndata: ${JSON.stringify({ message: 'Agent stream error' })}\n\n`);
        res.end();
      });
    } catch {
      res.write(`event: error\ndata: ${JSON.stringify({ message: 'Agent unavailable' })}\n\n`);
      res.end();
    }
  }

  async getConversations(userId: string) {
    return this.prisma.aiConversation.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, title: true, createdAt: true, updatedAt: true },
    });
  }

  async getConversationMessages(userId: string, conversationId: string) {
    const conversation = await this.prisma.aiConversation.findFirst({
      where: { id: conversationId, userId },
    });
    if (!conversation) return null;
    return this.prisma.aiMessage.findMany({
      where: { conversationId, role: { in: ['user', 'assistant'] } },
      orderBy: { createdAt: 'asc' },
      select: { id: true, role: true, content: true, createdAt: true },
    });
  }

  async deleteConversation(userId: string, conversationId: string) {
    const conversation = await this.prisma.aiConversation.findFirst({
      where: { id: conversationId, userId },
    });
    if (!conversation) return null;
    await this.prisma.aiConversation.delete({ where: { id: conversationId } });
    return { success: true };
  }

  private async getOrCreateConversation(userId: string, conversationId: string | undefined, message: string) {
    if (conversationId) {
      const existing = await this.prisma.aiConversation.findFirst({
        where: { id: conversationId, userId },
      });
      if (existing) return existing;
    }
    return this.prisma.aiConversation.create({
      data: {
        userId,
        title: message.slice(0, 20),
      },
    });
  }

  private async loadHistory(conversationId: string) {
    const rows = await this.prisma.aiMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      take: 20,
    });
    return rows.map((m: any) => {
      return { role: m.role, content: m.content || '' };
    }).filter((m: any) => m.role === 'user' || m.role === 'assistant');
  }
}

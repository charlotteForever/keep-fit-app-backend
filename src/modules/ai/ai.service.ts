import { Injectable } from '@nestjs/common';
import { Response } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import { ToolExecutorService } from './tools/tool-executor.service';
import { allTools } from './tools/tool-registry';
import axios from 'axios';

@Injectable()
export class AiService {
  private readonly baseURL = 'https://api.deepseek.com';
  private readonly model = 'deepseek-chat';

  constructor(
    private prisma: PrismaService,
    private toolExecutor: ToolExecutorService,
  ) {}

  async chat(userId: string, message: string, conversationId: string | undefined, res: Response) {
    // 1. 获取或创建对话
    const conversation = await this.getOrCreateConversation(userId, conversationId, message);

    // 2. 保存用户消息
    await this.prisma.aiMessage.create({
      data: { conversationId: conversation.id, role: 'user', content: message },
    });

    // 3. 加载对话历史（最近20条）
    const history = await this.loadHistory(conversation.id);

    // 4. 获取用户上下文
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dailyState = await this.prisma.dailyState.findFirst({
      where: { userId, date: today },
    });

    const systemPrompt = this.buildSystemPrompt(user, dailyState);

    // 5. 设置 SSE 响应头
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // 6. 驱动 Function Calling 循环
    await this.runAgentLoop(userId, conversation.id, systemPrompt, history, res);
  }

  private async runAgentLoop(
    userId: string,
    conversationId: string,
    systemPrompt: string,
    history: any[],
    res: Response,
  ) {
    const messages = [{ role: 'system', content: systemPrompt }, ...history];
    let assistantContent = '';
    let toolCallsBuffer: any[] = [];

    try {
      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model: this.model,
          messages,
          tools: allTools,
          tool_choice: 'auto',
          stream: true,
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
            'Content-Type': 'application/json',
          },
          responseType: 'stream',
        },
      );

      await new Promise<void>((resolve, reject) => {
        let buffer = '';

        response.data.on('data', (chunk: Buffer) => {
          buffer += chunk.toString();
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const data = line.slice(6).trim();
            if (data === '[DONE]') { resolve(); return; }

            try {
              const parsed = JSON.parse(data);
              const delta = parsed.choices?.[0]?.delta;
              if (!delta) continue;

              // 文字 token
              if (delta.content) {
                assistantContent += delta.content;
                res.write(`event: token\ndata: ${JSON.stringify({ content: delta.content })}\n\n`);
              }

              // tool_calls 增量（需要拼接）
              if (delta.tool_calls) {
                for (const tc of delta.tool_calls) {
                  const idx = tc.index ?? 0;
                  if (!toolCallsBuffer[idx]) {
                    toolCallsBuffer[idx] = { id: '', type: 'function', function: { name: '', arguments: '' } };
                  }
                  if (tc.id) toolCallsBuffer[idx].id = tc.id;
                  if (tc.function?.name) toolCallsBuffer[idx].function.name += tc.function.name;
                  if (tc.function?.arguments) toolCallsBuffer[idx].function.arguments += tc.function.arguments;
                }
              }
            } catch {}
          }
        });

        response.data.on('end', () => resolve());
        response.data.on('error', reject);
      });

      // 7. 如果有 tool_calls，执行工具并递归
      if (toolCallsBuffer.length > 0) {
        // 保存 assistant 消息（含 tool_calls）
        await this.prisma.aiMessage.create({
          data: {
            conversationId,
            role: 'assistant',
            content: assistantContent || null,
            toolCallsJson: toolCallsBuffer as any,
          },
        });

        // 执行每个工具
        for (const tc of toolCallsBuffer) {
          const toolName = tc.function.name;
          const args = JSON.parse(tc.function.arguments || '{}');

          res.write(`event: tool_call\ndata: ${JSON.stringify({ toolName, status: 'calling' })}\n\n`);

          const result = await this.toolExecutor.execute(toolName, args, userId);

          res.write(`event: tool_result\ndata: ${JSON.stringify({ toolName, result })}\n\n`);

          // 保存 tool 结果消息
          await this.prisma.aiMessage.create({
            data: {
              conversationId,
              role: 'tool',
              content: JSON.stringify(result),
              toolName,
              toolCallId: tc.id,
            },
          });
        }

        // 重新加载历史，递归调用
        const newHistory = await this.loadHistory(conversationId);
        const systemMsg = { role: 'system', content: (await this.getSystemPromptForConversation(userId)) };
        await this.runAgentLoop(userId, conversationId, systemMsg.content, newHistory, res);
        return;
      }

      // 8. 纯文字回复，保存 assistant 消息
      if (assistantContent) {
        await this.prisma.aiMessage.create({
          data: { conversationId, role: 'assistant', content: assistantContent },
        });
      }

      res.write(`event: done\ndata: ${JSON.stringify({ conversationId })}\n\n`);
      res.end();
    } catch (error) {
      res.write(`event: error\ndata: ${JSON.stringify({ message: 'AI service error' })}\n\n`);
      res.end();
    }
  }

  private async getOrCreateConversation(userId: string, conversationId: string | undefined, firstMessage: string) {
    if (conversationId) {
      const existing = await this.prisma.aiConversation.findFirst({
        where: { id: conversationId, userId },
      });
      if (existing) return existing;
    }

    return this.prisma.aiConversation.create({
      data: {
        userId,
        title: firstMessage.slice(0, 20),
      },
    });
  }

  private async loadHistory(conversationId: string) {
    const messages = await this.prisma.aiMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      take: 20,
    });

    return messages.map((m) => {
      if (m.role === 'assistant' && m.toolCallsJson) {
        return { role: 'assistant', content: m.content || null, tool_calls: m.toolCallsJson };
      }
      if (m.role === 'tool') {
        return { role: 'tool', tool_call_id: m.toolCallId, name: m.toolName, content: m.content };
      }
      return { role: m.role, content: m.content };
    });
  }

  private buildSystemPrompt(user: any, dailyState: any): string {
    const todayCalories = dailyState?.calorieTotal ?? 0;
    const todayWorkout = dailyState?.workoutMinutes ?? 0;

    return `你是用户的 AI 健康伙伴，帮助用户管理饮食、运动和睡眠习惯。

你的原则：
- 只回答健康相关问题，拒绝无关话题
- 不提供医疗诊断，建议就医时明确说明
- 回答简洁，避免冗长说教
- 调用工具获取数据后，用自然语言总结给用户

用户信息：
- 昵称：${user?.nickname ?? '用户'}
- 目标：${user?.goalType ?? '未设置'}
- 今日热量摄入：${todayCalories} kcal
- 今日运动：${todayWorkout} 分钟
- 当前日期：${new Date().toLocaleDateString('zh-CN')}`;
  }

  private async getSystemPromptForConversation(userId: string): Promise<string> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dailyState = await this.prisma.dailyState.findFirst({ where: { userId, date: today } });
    return this.buildSystemPrompt(user, dailyState);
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
}

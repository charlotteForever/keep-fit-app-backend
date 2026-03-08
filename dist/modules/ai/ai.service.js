"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const tool_executor_service_1 = require("./tools/tool-executor.service");
const tool_registry_1 = require("./tools/tool-registry");
const axios_1 = __importDefault(require("axios"));
let AiService = class AiService {
    constructor(prisma, toolExecutor) {
        this.prisma = prisma;
        this.toolExecutor = toolExecutor;
        this.baseURL = 'https://api.deepseek.com';
        this.model = 'deepseek-chat';
    }
    async chat(userId, message, conversationId, res) {
        const conversation = await this.getOrCreateConversation(userId, conversationId, message);
        await this.prisma.aiMessage.create({
            data: { conversationId: conversation.id, role: 'user', content: message },
        });
        const history = await this.loadHistory(conversation.id);
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dailyState = await this.prisma.dailyState.findFirst({
            where: { userId, date: today },
        });
        const systemPrompt = this.buildSystemPrompt(user, dailyState);
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        await this.runAgentLoop(userId, conversation.id, systemPrompt, history, res);
    }
    async runAgentLoop(userId, conversationId, systemPrompt, history, res) {
        const messages = [{ role: 'system', content: systemPrompt }, ...history];
        let assistantContent = '';
        let toolCallsBuffer = [];
        try {
            const response = await axios_1.default.post(`${this.baseURL}/chat/completions`, {
                model: this.model,
                messages,
                tools: tool_registry_1.allTools,
                tool_choice: 'auto',
                stream: true,
            }, {
                headers: {
                    Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
                    'Content-Type': 'application/json',
                },
                responseType: 'stream',
            });
            await new Promise((resolve, reject) => {
                let buffer = '';
                response.data.on('data', (chunk) => {
                    buffer += chunk.toString();
                    const lines = buffer.split('\n');
                    buffer = lines.pop() || '';
                    for (const line of lines) {
                        if (!line.startsWith('data: '))
                            continue;
                        const data = line.slice(6).trim();
                        if (data === '[DONE]') {
                            resolve();
                            return;
                        }
                        try {
                            const parsed = JSON.parse(data);
                            const delta = parsed.choices?.[0]?.delta;
                            if (!delta)
                                continue;
                            if (delta.content) {
                                assistantContent += delta.content;
                                res.write(`event: token\ndata: ${JSON.stringify({ content: delta.content })}\n\n`);
                            }
                            if (delta.tool_calls) {
                                for (const tc of delta.tool_calls) {
                                    const idx = tc.index ?? 0;
                                    if (!toolCallsBuffer[idx]) {
                                        toolCallsBuffer[idx] = { id: '', type: 'function', function: { name: '', arguments: '' } };
                                    }
                                    if (tc.id)
                                        toolCallsBuffer[idx].id = tc.id;
                                    if (tc.function?.name)
                                        toolCallsBuffer[idx].function.name += tc.function.name;
                                    if (tc.function?.arguments)
                                        toolCallsBuffer[idx].function.arguments += tc.function.arguments;
                                }
                            }
                        }
                        catch { }
                    }
                });
                response.data.on('end', () => resolve());
                response.data.on('error', reject);
            });
            if (toolCallsBuffer.length > 0) {
                await this.prisma.aiMessage.create({
                    data: {
                        conversationId,
                        role: 'assistant',
                        content: assistantContent || null,
                        toolCallsJson: toolCallsBuffer,
                    },
                });
                for (const tc of toolCallsBuffer) {
                    const toolName = tc.function.name;
                    const args = JSON.parse(tc.function.arguments || '{}');
                    res.write(`event: tool_call\ndata: ${JSON.stringify({ toolName, status: 'calling' })}\n\n`);
                    const result = await this.toolExecutor.execute(toolName, args, userId);
                    res.write(`event: tool_result\ndata: ${JSON.stringify({ toolName, result })}\n\n`);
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
                const newHistory = await this.loadHistory(conversationId);
                const systemMsg = { role: 'system', content: (await this.getSystemPromptForConversation(userId)) };
                await this.runAgentLoop(userId, conversationId, systemMsg.content, newHistory, res);
                return;
            }
            if (assistantContent) {
                await this.prisma.aiMessage.create({
                    data: { conversationId, role: 'assistant', content: assistantContent },
                });
            }
            res.write(`event: done\ndata: ${JSON.stringify({ conversationId })}\n\n`);
            res.end();
        }
        catch (error) {
            res.write(`event: error\ndata: ${JSON.stringify({ message: 'AI service error' })}\n\n`);
            res.end();
        }
    }
    async getOrCreateConversation(userId, conversationId, firstMessage) {
        if (conversationId) {
            const existing = await this.prisma.aiConversation.findFirst({
                where: { id: conversationId, userId },
            });
            if (existing)
                return existing;
        }
        return this.prisma.aiConversation.create({
            data: {
                userId,
                title: firstMessage.slice(0, 20),
            },
        });
    }
    async loadHistory(conversationId) {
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
    buildSystemPrompt(user, dailyState) {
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
    async getSystemPromptForConversation(userId) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dailyState = await this.prisma.dailyState.findFirst({ where: { userId, date: today } });
        return this.buildSystemPrompt(user, dailyState);
    }
    async getConversations(userId) {
        return this.prisma.aiConversation.findMany({
            where: { userId },
            orderBy: { updatedAt: 'desc' },
            select: { id: true, title: true, createdAt: true, updatedAt: true },
        });
    }
    async getConversationMessages(userId, conversationId) {
        const conversation = await this.prisma.aiConversation.findFirst({
            where: { id: conversationId, userId },
        });
        if (!conversation)
            return null;
        return this.prisma.aiMessage.findMany({
            where: { conversationId, role: { in: ['user', 'assistant'] } },
            orderBy: { createdAt: 'asc' },
            select: { id: true, role: true, content: true, createdAt: true },
        });
    }
    async deleteConversation(userId, conversationId) {
        const conversation = await this.prisma.aiConversation.findFirst({
            where: { id: conversationId, userId },
        });
        if (!conversation)
            return null;
        await this.prisma.aiConversation.delete({ where: { id: conversationId } });
        return { success: true };
    }
};
exports.AiService = AiService;
exports.AiService = AiService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        tool_executor_service_1.ToolExecutorService])
], AiService);
//# sourceMappingURL=ai.service.js.map
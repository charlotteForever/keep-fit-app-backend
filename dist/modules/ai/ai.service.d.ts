import { Response } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import { ToolExecutorService } from './tools/tool-executor.service';
export declare class AiService {
    private prisma;
    private toolExecutor;
    private readonly baseURL;
    private readonly model;
    constructor(prisma: PrismaService, toolExecutor: ToolExecutorService);
    chat(userId: string, message: string, conversationId: string | undefined, res: Response): Promise<void>;
    private runAgentLoop;
    private getOrCreateConversation;
    private loadHistory;
    private buildSystemPrompt;
    private getSystemPromptForConversation;
    getConversations(userId: string): Promise<{
        id: string;
        title: string;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    getConversationMessages(userId: string, conversationId: string): Promise<{
        id: string;
        createdAt: Date;
        role: string;
        content: string;
    }[]>;
    deleteConversation(userId: string, conversationId: string): Promise<{
        success: boolean;
    }>;
}

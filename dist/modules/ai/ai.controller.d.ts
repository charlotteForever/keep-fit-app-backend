import { Response } from 'express';
import { AiService } from './ai.service';
import { ChatDto } from './dto/chat.dto';
export declare class AiController {
    private aiService;
    constructor(aiService: AiService);
    chat(user: any, dto: ChatDto, res: Response): Promise<void>;
    getConversations(user: any): Promise<{
        id: string;
        title: string;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    getConversationMessages(user: any, id: string): Promise<{
        id: string;
        createdAt: Date;
        role: string;
        content: string;
    }[]>;
    deleteConversation(user: any, id: string): Promise<{
        success: boolean;
    }>;
}

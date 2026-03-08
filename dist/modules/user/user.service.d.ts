import { PrismaService } from '../../prisma/prisma.service';
import { UpdateProfileDto } from './dto/user.dto';
export declare class UserService {
    private prisma;
    constructor(prisma: PrismaService);
    getProfile(userId: string): Promise<{
        id: string;
        email: string;
        nickname: string | null;
        age: number | null;
        gender: string | null;
        height: number | null;
        weight: number | null;
        goalType: string | null;
        dietReference: import("@prisma/client/runtime/library").JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateProfile(userId: string, dto: UpdateProfileDto): Promise<{
        id: string;
        email: string;
        nickname: string | null;
        age: number | null;
        gender: string | null;
        height: number | null;
        weight: number | null;
        goalType: string | null;
        dietReference: import("@prisma/client/runtime/library").JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateReference(userId: string, dietReference: any): Promise<{
        id: string;
        email: string;
        nickname: string | null;
        age: number | null;
        gender: string | null;
        height: number | null;
        weight: number | null;
        goalType: string | null;
        dietReference: import("@prisma/client/runtime/library").JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
}

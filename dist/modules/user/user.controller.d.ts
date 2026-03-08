import { UserService } from './user.service';
import { UpdateProfileDto, UpdateReferenceDto } from './dto/user.dto';
export declare class UserController {
    private userService;
    constructor(userService: UserService);
    getProfile(user: any): Promise<{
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
    updateProfile(user: any, dto: UpdateProfileDto): Promise<{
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
    updateReference(user: any, dto: UpdateReferenceDto): Promise<{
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

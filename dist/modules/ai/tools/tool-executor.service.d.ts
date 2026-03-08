import { PrismaService } from '../../../prisma/prisma.service';
export declare class ToolExecutorService {
    private prisma;
    constructor(prisma: PrismaService);
    execute(toolName: string, args: any, userId: string): Promise<any>;
    private getDietRecords;
    private getWorkoutRecords;
    private generateWorkoutPlan;
}

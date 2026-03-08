import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { DietModule } from './modules/diet/diet.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AiProxyModule } from './modules/ai-proxy/ai-proxy.module';
import { InternalAiToolsModule } from './modules/internal-ai-tools/internal-ai-tools.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    UserModule,
    DietModule,
    DashboardModule,
    AiProxyModule,
    InternalAiToolsModule,
  ],
})
export class AppModule {}

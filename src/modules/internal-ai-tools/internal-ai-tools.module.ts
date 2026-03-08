import { Module } from '@nestjs/common';
import { InternalAiToolsController } from './internal-ai-tools.controller';
import { InternalAiToolsService } from './internal-ai-tools.service';
import { NonceStoreService } from './nonce-store.service';
import { ServiceSignatureGuard } from './service-signature.guard';

@Module({
  controllers: [InternalAiToolsController],
  providers: [InternalAiToolsService, NonceStoreService, ServiceSignatureGuard],
})
export class InternalAiToolsModule {}

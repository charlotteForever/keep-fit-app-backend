import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { NonceStoreService } from './nonce-store.service';
import { safeCompareSignature, signPayload } from '../../common/security/service-signature.util';

@Injectable()
export class ServiceSignatureGuard implements CanActivate {
  private readonly sharedSecret = process.env.AGENT_SHARED_SECRET || 'dev-agent-secret';
  private readonly allowedSvcId = process.env.AGENT_CALLER_ID || 'keep-fit-agent';
  private readonly maxAgeMs = Number(process.env.SVC_SIGN_MAX_AGE_MS || 60000);

  constructor(private readonly nonceStore: NonceStoreService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const headers = request.headers;

    const svcId = headers['x-svc-id'];
    const timestamp = headers['x-svc-timestamp'];
    const nonce = headers['x-svc-nonce'];
    const signature = headers['x-svc-signature'];

    if (
      typeof svcId !== 'string' ||
      typeof timestamp !== 'string' ||
      typeof nonce !== 'string' ||
      typeof signature !== 'string'
    ) {
      throw new UnauthorizedException('Missing service signature headers');
    }

    if (svcId !== this.allowedSvcId) {
      throw new UnauthorizedException('Invalid service id');
    }

    const ts = Number(timestamp);
    if (!Number.isFinite(ts) || Math.abs(Date.now() - ts) > this.maxAgeMs) {
      throw new UnauthorizedException('Signature expired');
    }

    if (this.nonceStore.isReplay(nonce)) {
      throw new UnauthorizedException('Replay request');
    }

    const method = request.method || 'POST';
    const path = request.path || request.url;
    const body = ['GET', 'HEAD'].includes(method.toUpperCase()) ? '' : JSON.stringify(request.body || {});
    const expected = signPayload({ method, path, body, timestamp, nonce }, this.sharedSecret);
    if (!safeCompareSignature(signature, expected)) {
      throw new UnauthorizedException('Invalid signature');
    }

    if (!request.body?.userId || typeof request.body.userId !== 'string') {
      throw new BadRequestException('userId is required');
    }

    return true;
  }
}

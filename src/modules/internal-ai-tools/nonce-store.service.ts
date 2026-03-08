import { Injectable } from '@nestjs/common';

@Injectable()
export class NonceStoreService {
  private readonly ttlMs = 5 * 60 * 1000;
  private readonly seen = new Map<string, number>();

  isReplay(nonce: string): boolean {
    const now = Date.now();
    this.cleanup(now);
    if (this.seen.has(nonce)) {
      return true;
    }
    this.seen.set(nonce, now + this.ttlMs);
    return false;
  }

  private cleanup(now: number) {
    for (const [key, expiresAt] of this.seen.entries()) {
      if (expiresAt <= now) {
        this.seen.delete(key);
      }
    }
  }
}

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { verifySignature } from '@ton/crypto';
import { Cell, beginCell } from '@ton/core';

@Injectable()
export class AuthService {
  private nonces: Map<string, { nonce: string; expiresAt: Date }> = new Map();

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService
  ) {}

  generateNonce(address: string): string {
    const nonce = Math.random().toString(36).substring(2, 15) + 
                  Math.random().toString(36).substring(2, 15);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    this.nonces.set(address, { nonce, expiresAt });

    // Clean up expired nonces
    this.cleanupExpiredNonces();

    return nonce;
  }

  async verifySignature(
    address: string,
    signature: string,
    message: string
  ): Promise<string> {
    const nonceData = this.nonces.get(address);
    if (!nonceData) {
      throw new UnauthorizedException('Nonce not found or expired');
    }

    if (new Date() > nonceData.expiresAt) {
      this.nonces.delete(address);
      throw new UnauthorizedException('Nonce expired');
    }

    if (!message.includes(nonceData.nonce)) {
      throw new UnauthorizedException('Invalid nonce in message');
    }

    try {
      // Verify signature
      const messageCell = beginCell()
        .storeUint(0, 32) // wallet subwallet
        .storeBuffer(Buffer.from(message))
        .endCell();

      const isValid = await verifySignature(
        messageCell.hash(),
        Buffer.from(signature, 'hex'),
        address
      );

      if (!isValid) {
        throw new UnauthorizedException('Invalid signature');
      }

      // Remove used nonce
      this.nonces.delete(address);

      // Generate JWT
      const payload = { sub: address, wallet: address };
      return this.jwtService.sign(payload);
    } catch (error) {
      throw new UnauthorizedException('Signature verification failed');
    }
  }

  private cleanupExpiredNonces() {
    const now = new Date();
    for (const [address, data] of this.nonces.entries()) {
      if (now > data.expiresAt) {
        this.nonces.delete(address);
      }
    }
  }
}

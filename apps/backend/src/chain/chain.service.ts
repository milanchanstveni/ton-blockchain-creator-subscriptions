import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TonClient, Address } from '@ton/ton';

@Injectable()
export class ChainService {
  private client: TonClient;

  constructor(private config: ConfigService) {
    const apiKey = this.config.get<string>('TON_API_KEY');
    const apiUrl = this.config.get<string>('TON_API_URL', 'https://testnet.toncenter.com/api/v2');
    
    this.client = new TonClient({
      endpoint: apiUrl,
      apiKey,
    });
  }

  async getTransactions(address: string, limit: number = 100) {
    const addr = Address.parse(address);
    return this.client.getTransactions(addr, limit);
  }

  async getAccount(address: string) {
    const addr = Address.parse(address);
    return this.client.getAccount(addr);
  }

  async sendExternalMessage(to: Address, body: any) {
    // Send external message to contract
    // Implementation depends on specific contract interface
    return this.client.sendExternalMessage(to, body);
  }
}

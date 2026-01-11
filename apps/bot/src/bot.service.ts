import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class BotService {
  private readonly logger = new Logger(BotService.name);
  private backendUrl: string;

  constructor() {
    this.backendUrl = process.env.BACKEND_URL || 'http://localhost:3000';
  }

  async grantAccess(
    creatorWallet: string,
    subscriberWallet: string,
    planId: number
  ) {
    try {
      const response = await axios.post(`${this.backendUrl}/bot/grant-access`, {
        creatorWallet,
        subscriberWallet,
        planId,
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error granting access:', error);
      throw error;
    }
  }

  async revokeAccess(
    creatorWallet: string,
    subscriberWallet: string,
    planId: number
  ) {
    try {
      const response = await axios.post(`${this.backendUrl}/bot/revoke-access`, {
        creatorWallet,
        subscriberWallet,
        planId,
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error revoking access:', error);
      throw error;
    }
  }
}

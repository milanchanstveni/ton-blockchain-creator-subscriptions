export type SubscriptionStatus = 'ACTIVE' | 'GRACE' | 'EXPIRED' | 'CANCELED';

export interface Plan {
  planId: number;
  creatorWallet: string;
  priceNanoTon: bigint;
  periodSeconds: number;
  splitterAddress: string;
  metadataHash: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SplitRecipient {
  recipientWallet: string;
  bps: number; // basis points (0-10000)
}

export interface Subscription {
  creatorWallet: string;
  planId: number;
  subscriberWallet: string;
  status: SubscriptionStatus;
  currentStart: Date;
  currentEnd: Date;
  nextChargeAt: Date | null;
  pluginAddress: string | null;
  lastChargeTx: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Payment {
  txHash: string;
  creatorWallet: string;
  planId: number;
  subscriberWallet: string;
  amount: bigint;
  timestamp: Date;
  kind: 'manual' | 'autopay';
  rawPayload: Record<string, unknown>;
}

export interface TelegramGate {
  creatorWallet: string;
  channelId: string;
  botAdminVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PluginConfig {
  subscriberWalletAddress: string;
  payeeAddress: string; // RevenueSplitter address
  amountNanoTon: bigint;
  periodSeconds: number;
  planRef?: {
    creatorWallet: string;
    planId: number;
  };
}

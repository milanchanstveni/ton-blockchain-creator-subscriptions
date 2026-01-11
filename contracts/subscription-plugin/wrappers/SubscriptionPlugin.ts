import { Contract, ContractProvider, Sender, Address, Cell, contractAddress, beginCell } from '@ton/core';

export type SubscriptionPluginConfig = {
  owner: Address; // Subscriber wallet address
  beneficiary: Address; // RevenueSplitter address (immutable)
  amount: bigint; // Payment amount in nanoTON
  period: number; // Period in seconds
  timeout: number; // Timeout in seconds
  startTime?: number; // Optional start time (Unix timestamp)
};

export function subscriptionPluginConfigToCell(config: SubscriptionPluginConfig): Cell {
  const startTime = config.startTime || Math.floor(Date.now() / 1000);
  
  return beginCell()
    .storeAddress(config.owner)
    .storeAddress(config.beneficiary)
    .storeCoins(config.amount)
    .storeUint(config.period, 32)
    .storeUint(config.timeout, 32)
    .storeUint(startTime, 64) // last_payment_time (initially set to start time)
    .storeBit(true) // active
    .endCell();
}

export const SubscriptionPluginOpcodes = {
  charge: 0x1234567c,
  cancel: 0x1234567d,
};

export class SubscriptionPlugin implements Contract {
  constructor(
    readonly address: Address,
    readonly init?: { code: Cell; data: Cell }
  ) {}

  static createFromAddress(address: Address) {
    return new SubscriptionPlugin(address);
  }

  static createFromConfig(config: SubscriptionPluginConfig, code: Cell, workchain = 0) {
    const data = subscriptionPluginConfigToCell(config);
    const init = { code, data };
    return new SubscriptionPlugin(contractAddress(workchain, init), init);
  }

  /**
   * Send external message to trigger charge
   * Called by backend scheduler
   */
  async sendCharge(provider: ContractProvider) {
    await provider.external(
      beginCell()
        .storeUint(SubscriptionPluginOpcodes.charge, 32)
        .storeUint(0, 64) // query_id
        .endCell()
    );
  }

  /**
   * Cancel subscription (internal message from owner)
   */
  async sendCancel(provider: ContractProvider, via: Sender) {
    await provider.internal(via, {
      value: '0.05',
      body: beginCell()
        .storeUint(SubscriptionPluginOpcodes.cancel, 32)
        .storeUint(0, 64) // query_id
        .endCell(),
    });
  }

  /**
   * Get subscription information
   */
  async getSubscriptionInfo(provider: ContractProvider) {
    const result = await provider.get('get_subscription_info', []);
    return {
      amount: result.stack.readBigNumber(),
      period: result.stack.readNumber(),
      lastPaymentTime: result.stack.readNumber(),
      active: result.stack.readNumber() === 1,
    };
  }

  /**
   * Get beneficiary address (RevenueSplitter)
   */
  async getBeneficiary(provider: ContractProvider): Promise<Address> {
    const result = await provider.get('get_beneficiary', []);
    return result.stack.readAddress();
  }
}

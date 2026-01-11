import { Contract, ContractProvider, Sender, Address, Cell, contractAddress, beginCell } from '@ton/core';

export type Plan = {
  planId: number;
  priceNanoTon: bigint;
  periodSeconds: number;
  splitterAddress: Address;
  metadataHash: string;
  active: boolean;
};

export type PlanRegistryConfig = {};

export class PlanRegistry implements Contract {
  constructor(
    readonly address: Address,
    readonly init?: { code: Cell; data: Cell }
  ) {}

  static createFromAddress(address: Address) {
    return new PlanRegistry(address);
  }

  static createFromConfig(config: PlanRegistryConfig, code: Cell, workchain = 0) {
    const data = beginCell().endCell();
    const init = { code, data };
    return new PlanRegistry(contractAddress(workchain, init), init);
  }

  async sendCreatePlan(
    provider: ContractProvider,
    via: Sender,
    plan: Plan
  ) {
    await provider.internal(via, {
      value: '0.1',
      body: beginCell()
        .storeUint(0x12345679, 32) // create_plan opcode
        .storeUint(0, 64)
        .storeUint(plan.planId, 32)
        .storeCoins(plan.priceNanoTon)
        .storeUint(plan.periodSeconds, 32)
        .storeAddress(plan.splitterAddress)
        .storeBuffer(Buffer.from(plan.metadataHash, 'hex'))
        .storeBit(plan.active)
        .endCell(),
    });
  }

  async sendUpdatePlan(
    provider: ContractProvider,
    via: Sender,
    planId: number,
    plan: Partial<Plan>
  ) {
    await provider.internal(via, {
      value: '0.1',
      body: beginCell()
        .storeUint(0x1234567a, 32) // update_plan opcode
        .storeUint(0, 64)
        .storeUint(planId, 32)
        .storeCoins(plan.priceNanoTon || BigInt(0))
        .storeUint(plan.periodSeconds || 0, 32)
        .storeAddress(plan.splitterAddress || Address.parse('EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c'))
        .storeBuffer(Buffer.from(plan.metadataHash || '0'.repeat(64), 'hex'))
        .storeBit(plan.active ?? false)
        .endCell(),
    });
  }

  async sendSetPlanActive(
    provider: ContractProvider,
    via: Sender,
    planId: number,
    active: boolean
  ) {
    await provider.internal(via, {
      value: '0.1',
      body: beginCell()
        .storeUint(0x1234567b, 32) // set_plan_active opcode
        .storeUint(0, 64)
        .storeUint(planId, 32)
        .storeBit(active)
        .endCell(),
    });
  }

  async getPlan(provider: ContractProvider, creator: Address, planId: number) {
    const result = await provider.get('get_plan', [
      { type: 'slice', cell: beginCell().storeAddress(creator).endCell() },
      { type: 'int', value: BigInt(planId) },
    ]);
    return result.stack;
  }

  async getPlans(provider: ContractProvider, creator: Address) {
    const result = await provider.get('get_plans', [
      { type: 'slice', cell: beginCell().storeAddress(creator).endCell() },
    ]);
    return result.stack;
  }
}

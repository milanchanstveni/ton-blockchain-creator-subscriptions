import { Contract, ContractProvider, Sender, Address, Cell, contractAddress, beginCell } from '@ton/core';

export type RevenueSplitterConfig = {
  owner: Address;
  recipients: Array<{ address: Address; bps: number }>;
  platformAddress?: Address;
  platformFeeBps?: number;
};

export function revenueSplitterConfigToCell(config: RevenueSplitterConfig): Cell {
  return beginCell()
    .storeAddress(config.owner)
    .storeUint(config.recipients.length, 8)
    .storeRef(
      beginCell()
        .storeUint(config.platformFeeBps || 0, 16)
        .storeAddress(config.platformAddress || null)
        .endCell()
    )
    .storeRef(
      beginCell()
        .store(
          config.recipients.map((r) =>
            beginCell().storeAddress(r.address).storeUint(r.bps, 16).endCell()
          )
        )
        .endCell()
    )
    .endCell();
}

export const RevenueSplitterOpcodes = {
  updateRecipients: 0x12345678,
  distribute: 0x87654321,
};

export class RevenueSplitter implements Contract {
  constructor(
    readonly address: Address,
    readonly init?: { code: Cell; data: Cell }
  ) {}

  static createFromAddress(address: Address) {
    return new RevenueSplitter(address);
  }

  static createFromConfig(config: RevenueSplitterConfig, code: Cell, workchain = 0) {
    const data = revenueSplitterConfigToCell(config);
    const init = { code, data };
    return new RevenueSplitter(contractAddress(workchain, init), init);
  }

  async sendUpdateRecipients(
    provider: ContractProvider,
    via: Sender,
    recipients: Array<{ address: Address; bps: number }>
  ) {
    await provider.internal(via, {
      value: '0.05',
      body: beginCell()
        .storeUint(RevenueSplitterOpcodes.updateRecipients, 32)
        .storeUint(0, 64) // query_id
        .storeUint(recipients.length, 8)
        .storeRef(
          beginCell()
            .store(
              recipients.map((r) =>
                beginCell().storeAddress(r.address).storeUint(r.bps, 16).endCell()
              )
            )
            .endCell()
        )
        .endCell(),
    });
  }

  async sendDistribute(provider: ContractProvider, via: Sender) {
    await provider.internal(via, {
      value: '0.05',
      body: beginCell()
        .storeUint(RevenueSplitterOpcodes.distribute, 32)
        .storeUint(0, 64) // query_id
        .endCell(),
    });
  }

  async getRecipients(provider: ContractProvider) {
    const result = await provider.get('get_recipients', []);
    return result.stack;
  }

  async getOwner(provider: ContractProvider) {
    const result = await provider.get('get_owner', []);
    return result.stack.readAddress();
  }
}

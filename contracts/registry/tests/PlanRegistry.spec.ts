import { Blockchain, SandboxContract, TreasuryContract } from '@ton/sandbox';
import { beginCell, Cell, toNano, Address } from '@ton/core';
import { PlanRegistry } from '../wrappers/PlanRegistry';
import '@ton/test-utils';
import { compile } from '@ton/blueprint';

describe('PlanRegistry', () => {
  let code: Cell;
  let blockchain: Blockchain;
  let deployer: SandboxContract<TreasuryContract>;
  let creator: SandboxContract<TreasuryContract>;
  let splitter: SandboxContract<TreasuryContract>;

  beforeAll(async () => {
    code = await compile('PlanRegistry');
  });

  beforeEach(async () => {
    blockchain = await Blockchain.create();
    deployer = await blockchain.treasury('deployer');
    creator = await blockchain.treasury('creator');
    splitter = await blockchain.treasury('splitter');
  });

  it('should deploy', async () => {
    const registry = PlanRegistry.createFromConfig({}, code);
    const result = await blockchain.sendDeploy(deployer, registry, toNano('0.1'));

    expect(result.transactions).toHaveTransaction({
      from: deployer.address,
      to: registry.address,
      deploy: true,
      success: true,
    });
  });

  it('should create a plan', async () => {
    const registry = PlanRegistry.createFromConfig({}, code);
    await blockchain.sendDeploy(deployer, registry, toNano('0.1'));

    const plan = {
      planId: 1,
      priceNanoTon: toNano('10'),
      periodSeconds: 2592000, // 30 days
      splitterAddress: splitter.address,
      metadataHash: '0'.repeat(64),
      active: true,
    };

    const result = await blockchain.sendMessage({
      from: creator.address,
      to: registry.address,
      value: toNano('0.1'),
      body: beginCell()
        .storeUint(0x12345679, 32)
        .storeUint(0, 64)
        .storeUint(plan.planId, 32)
        .storeCoins(plan.priceNanoTon)
        .storeUint(plan.periodSeconds, 32)
        .storeAddress(plan.splitterAddress)
        .storeBuffer(Buffer.from(plan.metadataHash, 'hex'))
        .storeBit(plan.active)
        .endCell(),
    });

    await blockchain.run();

    expect(result.transactions).toHaveTransaction({
      from: creator.address,
      to: registry.address,
      success: true,
    });
  });
});

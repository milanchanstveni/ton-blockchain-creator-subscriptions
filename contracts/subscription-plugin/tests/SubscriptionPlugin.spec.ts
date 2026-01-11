import { Blockchain, SandboxContract, TreasuryContract } from '@ton/sandbox';
import { beginCell, Cell, toNano, Address } from '@ton/core';
import { SubscriptionPlugin } from '../wrappers/SubscriptionPlugin';
import '@ton/test-utils';
import { compile } from '@ton/blueprint';

describe('SubscriptionPlugin', () => {
  let code: Cell;
  let blockchain: Blockchain;
  let deployer: SandboxContract<TreasuryContract>;
  let subscriber: SandboxContract<TreasuryContract>;
  let beneficiary: SandboxContract<TreasuryContract>;

  beforeAll(async () => {
    code = await compile('SubscriptionPlugin');
  });

  beforeEach(async () => {
    blockchain = await Blockchain.create();
    deployer = await blockchain.treasury('deployer');
    subscriber = await blockchain.treasury('subscriber');
    beneficiary = await blockchain.treasury('beneficiary');
  });

  it('should deploy', async () => {
    const plugin = SubscriptionPlugin.createFromConfig(
      {
        owner: subscriber.address,
        beneficiary: beneficiary.address,
        amount: toNano('10'),
        period: 2592000, // 30 days
        timeout: 86400,
      },
      code
    );

    const result = await blockchain.sendDeploy(deployer, plugin, toNano('0.1'));

    expect(result.transactions).toHaveTransaction({
      from: deployer.address,
      to: plugin.address,
      deploy: true,
      success: true,
    });
  });

  it('should return correct subscription info', async () => {
    const plugin = SubscriptionPlugin.createFromConfig(
      {
        owner: subscriber.address,
        beneficiary: beneficiary.address,
        amount: toNano('10'),
        period: 2592000,
        timeout: 86400,
      },
      code
    );

    await blockchain.sendDeploy(deployer, plugin, toNano('0.1'));

    const openedPlugin = blockchain.openContract(plugin);
    const info = await openedPlugin.getSubscriptionInfo();
    const beneficiaryAddr = await openedPlugin.getBeneficiary();

    expect(info.amount).toEqual(toNano('10'));
    expect(info.period).toBe(2592000);
    expect(info.active).toBe(true);
    expect(beneficiaryAddr.equals(beneficiary.address)).toBe(true);
  });

  it('should not allow charge before period', async () => {
    const plugin = SubscriptionPlugin.createFromConfig(
      {
        owner: subscriber.address,
        beneficiary: beneficiary.address,
        amount: toNano('10'),
        period: 2592000,
        timeout: 86400,
        startTime: Math.floor(Date.now() / 1000),
      },
      code
    );

    await blockchain.sendDeploy(deployer, plugin, toNano('0.1'));

    // Try to charge immediately (should fail)
    const result = await blockchain.sendMessage({
      from: deployer.address,
      to: plugin.address,
      value: toNano('0.05'),
      body: beginCell()
        .storeUint(0x1234567c, 32) // charge opcode
        .storeUint(0, 64)
        .endCell(),
    });

    await blockchain.run();

    // Should fail because period hasn't passed
    expect(result.transactions).toHaveTransaction({
      from: deployer.address,
      to: plugin.address,
      success: false,
      exitCode: 402, // Period not passed
    });
  });

  it('should allow cancel by owner', async () => {
    const plugin = SubscriptionPlugin.createFromConfig(
      {
        owner: subscriber.address,
        beneficiary: beneficiary.address,
        amount: toNano('10'),
        period: 2592000,
        timeout: 86400,
      },
      code
    );

    await blockchain.sendDeploy(deployer, plugin, toNano('0.1'));

    const openedPlugin = blockchain.openContract(plugin);
    
    // Cancel by owner
    await openedPlugin.sendCancel(subscriber.getSender(), toNano('0.05'));
    await blockchain.run();

    const info = await openedPlugin.getSubscriptionInfo();
    expect(info.active).toBe(false);
  });
});

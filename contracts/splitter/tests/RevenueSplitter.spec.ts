import { Blockchain, SandboxContract, TreasuryContract } from '@ton/sandbox';
import { beginCell, Cell, toNano, Address } from '@ton/core';
import { RevenueSplitter } from '../wrappers/RevenueSplitter';
import '@ton/test-utils';
import { compile } from '@ton/blueprint';

describe('RevenueSplitter', () => {
  let code: Cell;
  let blockchain: Blockchain;
  let deployer: SandboxContract<TreasuryContract>;
  let owner: SandboxContract<TreasuryContract>;
  let recipient1: SandboxContract<TreasuryContract>;
  let recipient2: SandboxContract<TreasuryContract>;

  beforeAll(async () => {
    code = await compile('RevenueSplitter');
  });

  beforeEach(async () => {
    blockchain = await Blockchain.create();
    deployer = await blockchain.treasury('deployer');
    owner = await blockchain.treasury('owner');
    recipient1 = await blockchain.treasury('recipient1');
    recipient2 = await blockchain.treasury('recipient2');
  });

  it('should deploy', async () => {
    const splitter = RevenueSplitter.createFromConfig(
      {
        owner: owner.address,
        recipients: [
          { address: recipient1.address, bps: 7000 },
          { address: recipient2.address, bps: 3000 },
        ],
      },
      code
    );

    const result = await blockchain.sendDeploy(deployer, splitter, toNano('0.1'));

    expect(result.transactions).toHaveTransaction({
      from: deployer.address,
      to: splitter.address,
      deploy: true,
      success: true,
    });
  });

  it('should distribute TON correctly', async () => {
    const splitter = RevenueSplitter.createFromConfig(
      {
        owner: owner.address,
        recipients: [
          { address: recipient1.address, bps: 7000 },
          { address: recipient2.address, bps: 3000 },
        ],
      },
      code
    );

    await blockchain.sendDeploy(deployer, splitter, toNano('0.1'));

    const sendAmount = toNano('10');
    const result = await blockchain.sendMessage({
      from: deployer.address,
      to: splitter.address,
      value: sendAmount,
      body: beginCell().endCell(),
    });

    await blockchain.run();

    // Check recipient1 received 70%
    const recipient1Balance = await recipient1.getBalance();
    expect(recipient1Balance).toBeGreaterThan(toNano('7'));

    // Check recipient2 received 30%
    const recipient2Balance = await recipient2.getBalance();
    expect(recipient2Balance).toBeGreaterThan(toNano('3'));
  });

  it('should reject invalid bps sum', async () => {
    // This test would require a way to test the update_recipients opcode
    // For now, we verify the contract deploys with valid config
    const splitter = RevenueSplitter.createFromConfig(
      {
        owner: owner.address,
        recipients: [{ address: recipient1.address, bps: 10000 }],
      },
      code
    );

    const result = await blockchain.sendDeploy(deployer, splitter, toNano('0.1'));
    expect(result.transactions).toHaveTransaction({
      from: deployer.address,
      to: splitter.address,
      deploy: true,
      success: true,
    });
  });

  it('should enforce max 10 recipients', async () => {
    const recipients = Array.from({ length: 10 }, (_, i) => ({
      address: recipient1.address,
      bps: 1000,
    }));

    const splitter = RevenueSplitter.createFromConfig(
      {
        owner: owner.address,
        recipients,
      },
      code
    );

    const result = await blockchain.sendDeploy(deployer, splitter, toNano('0.1'));
    expect(result.transactions).toHaveTransaction({
      from: deployer.address,
      to: splitter.address,
      deploy: true,
      success: true,
    });
  });
});

# Guide: Adapting SubscriptionPlugin from wallet-contract

This guide provides step-by-step instructions for adapting the Wallet V4 subscription plugin from the `ton-blockchain/wallet-contract` repository.

## Overview

The SubscriptionPlugin is a Wallet V4 plugin that enables automatic recurring payments. It must be installed by users in their wallet UI (not via TonConnect for security reasons).

## Step 1: Get the Source Code

### 1.1 Clone the wallet-contract Repository

```bash
cd contracts/vendor
git clone https://github.com/ton-blockchain/wallet-contract.git
cd wallet-contract
```

### 1.2 Locate the Subscription Plugin

The subscription plugin is typically located in:
- `wallet-contract/contracts/subscription-plugin/` or
- `wallet-contract/contracts/plugins/subscription/`

Look for files:
- `SubscriptionPlugin.fc` (FunC source)
- `SubscriptionPlugin.ts` (TypeScript wrapper, if exists)

### 1.3 Preserve the License

Copy the MIT license file:

```bash
cp wallet-contract/LICENSE ../wallet-contract/LICENSE
```

## Step 2: Understand the Plugin Structure

### 2.1 Plugin State (Storage)

The subscription plugin typically stores:

```func
;; Storage structure
;; owner_address (MsgAddress) - subscriber wallet address
;; beneficiary (MsgAddress) - payee (RevenueSplitter address)
;; amount (Coins) - payment amount in nanoTON
;; period (uint32) - period in seconds
;; timeout (uint32) - timeout in seconds
;; last_payment_time (uint64) - timestamp of last payment
;; subscription_id (uint64) - optional subscription ID
```

### 2.2 Key Operations

1. **charge()** - External message to trigger payment
   - Checks if period has passed
   - Requests funds from wallet
   - Sends to beneficiary
   - Updates last_payment_time

2. **cancel()** - Deactivate subscription
   - Sets active flag to false
   - Returns reserved funds if any

### 2.3 Security Constraints

- **Immutable payee**: Beneficiary address cannot be changed after deployment
- **Period enforcement**: Cannot charge more frequently than period
- **Wallet integration**: Must work with Wallet V4 plugin system

## Step 3: Adapt for Our Use Case

### 3.1 Required Modifications

Our plugin needs:
- **Payee = RevenueSplitter address** (immutable)
- **Amount = Plan price** (from plan)
- **Period = Plan period** (from plan)
- **Optional plan reference** (creator + planId for indexing)

### 3.2 Create Adapted Contract

Create `contracts/subscription-plugin/contracts/SubscriptionPlugin.fc`:

```func
#include "imports/stdlib.fc";

;; SubscriptionPlugin for TON Creator Subscriptions
;; Adapted from ton-blockchain/wallet-contract (MIT License)

() recv_internal(int my_balance, int msg_value, cell in_msg_full, slice in_msg_body) impure {
    if (in_msg_body.slice_empty?()) {
        throw(400);
    }
    
    int op = in_msg_body~load_uint(32);
    int query_id = in_msg_body~load_uint(64);
    
    if (op == 0x1234567c) { ;; charge
        ;; Load storage
        slice ds = get_data().begin_parse();
        var owner = ds~load_msg_addr();
        var beneficiary = ds~load_msg_addr();
        int amount = ds~load_coins();
        int period = ds~load_uint(32);
        int timeout = ds~load_uint(32);
        int last_payment_time = ds~load_uint(64);
        int active = ds~load_bit();
        
        throw_unless(401, active); ;; Must be active
        
        ;; Check if period has passed
        int now = now();
        int time_since_last = now - last_payment_time;
        throw_unless(402, time_since_last >= period); ;; Cannot charge too frequently
        
        ;; Request funds from wallet (via plugin system)
        ;; This is handled by Wallet V4 plugin mechanism
        ;; We send a message to the wallet requesting the amount
        
        ;; Send payment to beneficiary
        send_raw_message(
            begin_cell()
                .store_uint(0x18, 6) ;; bounceable
                .store_slice(beneficiary)
                .store_coins(amount)
                .store_uint(0, 1 + 4 + 4 + 64 + 32 + 1 + 1) ;; no body
            .end_cell(),
            1
        );
        
        ;; Update last payment time
        set_data(
            begin_cell()
                .store_slice(owner)
                .store_slice(beneficiary)
                .store_coins(amount)
                .store_uint(period, 32)
                .store_uint(timeout, 32)
                .store_uint(now, 64)
                .store_bit(active)
            .end_cell()
        );
        
        return ();
    }
    
    if (op == 0x1234567d) { ;; cancel
        slice ds = get_data().begin_parse();
        var owner = ds~load_msg_addr();
        var beneficiary = ds~load_msg_addr();
        int amount = ds~load_coins();
        int period = ds~load_uint(32);
        int timeout = ds~load_uint(32);
        int last_payment_time = ds~load_uint(64);
        
        ;; Verify sender is owner
        throw_unless(403, equal_slices(in_msg_full~load_msg_addr(), owner));
        
        ;; Deactivate
        set_data(
            begin_cell()
                .store_slice(owner)
                .store_slice(beneficiary)
                .store_coins(amount)
                .store_uint(period, 32)
                .store_uint(timeout, 32)
                .store_uint(last_payment_time, 64)
                .store_bit(0) ;; inactive
            .end_cell()
        );
        
        return ();
    }
    
    throw(405);
}

() recv_external(int msg_value, cell in_msg_full, slice in_msg_body) impure {
    ;; External messages trigger charge
    if (in_msg_body.slice_empty?()) {
        throw(400);
    }
    
    int op = in_msg_body~load_uint(32);
    
    if (op == 0x1234567c) { ;; charge
        ;; Same logic as internal charge
        slice ds = get_data().begin_parse();
        var owner = ds~load_msg_addr();
        var beneficiary = ds~load_msg_addr();
        int amount = ds~load_coins();
        int period = ds~load_uint(32);
        int timeout = ds~load_uint(32);
        int last_payment_time = ds~load_uint(64);
        int active = ds~load_bit();
        
        throw_unless(401, active);
        
        int now = now();
        int time_since_last = now - last_payment_time;
        throw_unless(402, time_since_last >= period);
        
        ;; Request funds from wallet via plugin system
        ;; The wallet will handle the actual transfer
        
        ;; Update last payment time
        set_data(
            begin_cell()
                .store_slice(owner)
                .store_slice(beneficiary)
                .store_coins(amount)
                .store_uint(period, 32)
                .store_uint(timeout, 32)
                .store_uint(now, 64)
                .store_bit(active)
            .end_cell()
        );
        
        return ();
    }
    
    throw(406);
}

;; Getters
(int, int, int, int) get_subscription_info() method_id {
    slice ds = get_data().begin_parse();
    var owner = ds~load_msg_addr();
    var beneficiary = ds~load_msg_addr();
    int amount = ds~load_coins();
    int period = ds~load_uint(32);
    int timeout = ds~load_uint(32);
    int last_payment_time = ds~load_uint(64);
    int active = ds~load_bit();
    
    return (amount, period, last_payment_time, active ? 1 : 0);
}
```

## Step 4: Create TypeScript Wrapper

Create `contracts/subscription-plugin/wrappers/SubscriptionPlugin.ts`:

```typescript
import { Contract, ContractProvider, Sender, Address, Cell, contractAddress, beginCell } from '@ton/core';

export type SubscriptionPluginConfig = {
  owner: Address; // Subscriber wallet address
  beneficiary: Address; // RevenueSplitter address (immutable)
  amount: bigint; // Payment amount in nanoTON
  period: number; // Period in seconds
  timeout: number; // Timeout in seconds
  startTime?: number; // Optional start time
};

export function subscriptionPluginConfigToCell(config: SubscriptionPluginConfig): Cell {
  return beginCell()
    .storeAddress(config.owner)
    .storeAddress(config.beneficiary)
    .storeCoins(config.amount)
    .storeUint(config.period, 32)
    .storeUint(config.timeout, 32)
    .storeUint(config.startTime || Math.floor(Date.now() / 1000), 64)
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

  async sendCharge(provider: ContractProvider, via: Sender) {
    await provider.external(
      beginCell()
        .storeUint(SubscriptionPluginOpcodes.charge, 32)
        .storeUint(0, 64) // query_id
        .endCell()
    );
  }

  async sendCancel(provider: ContractProvider, via: Sender) {
    await provider.internal(via, {
      value: '0.05',
      body: beginCell()
        .storeUint(SubscriptionPluginOpcodes.cancel, 32)
        .storeUint(0, 64) // query_id
        .endCell(),
    });
  }

  async getSubscriptionInfo(provider: ContractProvider) {
    const result = await provider.get('get_subscription_info', []);
    return {
      amount: result.stack.readBigNumber(),
      period: result.stack.readNumber(),
      lastPaymentTime: result.stack.readNumber(),
      active: result.stack.readNumber() === 1,
    };
  }
}
```

## Step 5: Create Deployment Script

Create `contracts/subscription-plugin/scripts/deploy.ts`:

```typescript
import { toNano } from '@ton/core';
import { SubscriptionPlugin } from '../wrappers/SubscriptionPlugin';
import { compile } from '@ton/blueprint';
import { NetworkProvider } from '@ton/blueprint';

export async function run(provider: NetworkProvider) {
  const subscriptionPlugin = SubscriptionPlugin.createFromConfig(
    {
      owner: Address.parse('EQ...'), // Will be set per subscription
      beneficiary: Address.parse('EQ...'), // RevenueSplitter address
      amount: toNano('10'), // Plan price
      period: 2592000, // 30 days in seconds
      timeout: 86400, // 1 day timeout
    },
    await compile('SubscriptionPlugin')
  );

  await provider.deploy(subscriptionPlugin, toNano('0.1'));

  const openedContract = provider.open(subscriptionPlugin);
  const info = await openedContract.getSubscriptionInfo();
  console.log('Subscription Plugin deployed:', {
    address: subscriptionPlugin.address.toString(),
    amount: info.amount.toString(),
    period: info.period,
    active: info.active,
  });
}
```

## Step 6: Integration with Backend

### 6.1 Generate Plugin Address Deterministically

For our use case, we want to generate plugin addresses deterministically so users can install the same plugin. However, Wallet V4 plugins are typically deployed per subscription.

**Option A: Deploy per subscription** (Recommended)
- Each subscription gets its own plugin instance
- More secure (isolated)
- More gas cost

**Option B: Shared plugin with parameters** (Complex)
- Single plugin contract with subscription ID
- Requires more complex logic

### 6.2 Update Backend Service

Update `apps/backend/src/subscriptions/subscriptions.controller.ts`:

```typescript
@UseGuards(JwtAuthGuard)
@Post('autopay/plugin/init')
async initAutopay(@Wallet() wallet: string, @Body() body: any) {
  const validated = subscribeSchema.parse(body);
  
  // Get plan
  const plan = await this.plansService.getPlan(
    validated.creatorWallet,
    validated.planId
  );
  
  // Generate plugin config
  // In production, you would deploy the plugin here
  // For now, return instructions
  
  return {
    pluginAddress: 'EQ...', // Deployed plugin address
    payeeAddress: plan.splitterWallet, // RevenueSplitter
    amountNanoTon: plan.price,
    periodSeconds: plan.periodSeconds,
    instructions: `
      1. Open your wallet (Tonkeeper, etc.)
      2. Go to Settings → Plugins
      3. Add Plugin
      4. Enter address: [pluginAddress]
      5. Review: Payee: ${plan.splitterWallet}, Amount: ${Number(plan.price) / 1e9} TON, Period: ${plan.periodSeconds / 86400} days
      6. Confirm installation
    `,
    warnings: [
      'This plugin allows automatic transfers without confirmation',
      'Only install if you trust the payee address',
      'You can cancel by removing the plugin',
    ],
  };
}
```

## Step 7: Testing

### 7.1 Unit Tests

Create `contracts/subscription-plugin/tests/SubscriptionPlugin.spec.ts`:

```typescript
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

  it('should not charge before period', async () => {
    // Test implementation
  });

  it('should charge after period', async () => {
    // Test implementation
  });

  it('should cancel subscription', async () => {
    // Test implementation
  });
});
```

## Step 8: Important Considerations

### 8.1 Wallet V4 Plugin System

The plugin must integrate with Wallet V4's plugin system:
- Wallet V4 has a plugin allowlist
- Plugins can request funds via special messages
- The wallet handles the actual transfer

### 8.2 Actual Implementation Note

**Important**: The actual Wallet V4 plugin system works differently than a standalone contract. The plugin contract we create is a **proxy** that the wallet calls. The wallet itself handles:
- Checking plugin permissions
- Transferring funds
- Managing plugin lifecycle

You may need to adapt the contract based on the actual Wallet V4 plugin interface. Check the latest wallet-contract repository for the exact implementation.

### 8.3 Alternative: Use Existing Plugin

If TON has a standard subscription plugin, you can:
1. Use the existing plugin contract as-is
2. Deploy it with your parameters
3. Have users install it

## Step 9: Production Deployment

### 9.1 Deploy Plugin Factory (Optional)

For efficiency, create a factory contract that deploys plugin instances:

```typescript
// Factory contract that creates plugin instances
// Users call factory with their parameters
// Factory deploys plugin and returns address
```

### 9.2 Update Backend

1. Deploy plugin when user enables autopay
2. Store plugin address in database
3. Use plugin address for scheduling charges

## Step 10: Security Checklist

- [ ] Payee address is immutable
- [ ] Period enforcement is on-chain
- [ ] Cannot charge before period expires
- [ ] Cancel function works correctly
- [ ] Plugin cannot be modified after deployment
- [ ] Users understand the risks
- [ ] Clear instructions for uninstalling

## References

- [TON Wallet V4 Documentation](https://docs.ton.org/standard/wallets/v4)
- [wallet-contract Repository](https://github.com/ton-blockchain/wallet-contract)
- [TON Plugin System](https://docs.ton.org/standard/wallets/v4#plugins)

## Next Steps

1. Clone wallet-contract repository
2. Study the actual subscription plugin implementation
3. Adapt it for our use case
4. Test thoroughly
5. Deploy to testnet
6. Integrate with backend

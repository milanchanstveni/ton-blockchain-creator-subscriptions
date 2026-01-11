import { toNano, Address } from '@ton/core';
import { SubscriptionPlugin } from '../wrappers/SubscriptionPlugin';
import { compile } from '@ton/blueprint';
import { NetworkProvider } from '@ton/blueprint';

export async function run(provider: NetworkProvider) {
  // Example deployment - in production, these would come from plan/subscription data
  const subscriberWallet = Address.parse(provider.sender().address?.toString() || 'EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c');
  const revenueSplitter = Address.parse(process.env.REVENUE_SPLITTER_ADDRESS || 'EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c');
  
  const subscriptionPlugin = SubscriptionPlugin.createFromConfig(
    {
      owner: subscriberWallet,
      beneficiary: revenueSplitter, // RevenueSplitter address (immutable)
      amount: toNano('10'), // Plan price in TON
      period: 2592000, // 30 days in seconds
      timeout: 86400, // 1 day timeout
      startTime: Math.floor(Date.now() / 1000),
    },
    await compile('SubscriptionPlugin')
  );

  await provider.deploy(subscriptionPlugin, toNano('0.1'));

  const openedContract = provider.open(subscriptionPlugin);
  const info = await openedContract.getSubscriptionInfo();
  const beneficiary = await openedContract.getBeneficiary();
  
  console.log('Subscription Plugin deployed:');
  console.log('  Address:', subscriptionPlugin.address.toString());
  console.log('  Beneficiary (RevenueSplitter):', beneficiary.toString());
  console.log('  Amount:', info.amount.toString(), 'nanoTON');
  console.log('  Period:', info.period, 'seconds');
  console.log('  Active:', info.active);
  
  console.log('\n⚠️  IMPORTANT:');
  console.log('1. User must install this plugin in their Wallet V4');
  console.log('2. Plugin address:', subscriptionPlugin.address.toString());
  console.log('3. Beneficiary is IMMUTABLE:', beneficiary.toString());
  console.log('4. Plugin can charge automatically after period expires');
}

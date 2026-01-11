# Subscription Plugin

This contract is adapted from `ton-blockchain/wallet-contract` (MIT License).

The subscription plugin allows automatic recurring payments from a Wallet V4 to a specified payee address.

## Important Notes

- The plugin MUST be installed by the user in their wallet UI (cannot be installed via TonConnect)
- The payee address is immutable once set
- Charges can only occur once per period (enforced on-chain)
- Users must understand the risks before enabling autopay

## Implementation Status

This contract needs to be adapted from the wallet-contract repository. The original MIT license must be preserved in `contracts/vendor/wallet-contract/LICENSE`.

See the main project NOTICE file for attribution.

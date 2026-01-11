# Autopay UX Guide

## Important Warnings

⚠️ **CRITICAL SECURITY NOTICE**

The Wallet V4 subscription plugin allows **automatic transfers without user confirmation** after initial approval. This is a powerful feature with significant risks.

### What Users Must Understand

1. **One-Time Approval**: Installing the plugin is a one-time approval that enables future automatic transfers
2. **No Confirmation Required**: After installation, charges happen automatically without asking
3. **Verify Plugin Code**: Only install verified open-source plugin code (link to repository)
4. **Know Your Payee**: The exact address receiving funds (RevenueSplitter address)
5. **Know Your Amount**: The exact amount charged per period
6. **Know Your Period**: How often charges occur
7. **How to Cancel**: Instructions for removing the plugin in wallet UI

## User Flow

### Step 1: Initial Payment

1. User connects wallet via TON Connect
2. User manually pays first subscription period
3. Transaction goes to RevenueSplitter contract
4. Access is granted

### Step 2: Enable Autopay

1. User clicks "Enable Autopay" in Mini App
2. **Warning screen displayed** with:
   - Plugin security risks
   - Exact payee address
   - Amount per period
   - Period duration
   - Link to plugin source code
   - Instructions for uninstalling

3. User confirms understanding
4. Mini App shows step-by-step instructions:
   - Open wallet (Tonkeeper, etc.)
   - Navigate to Plugins/Subscriptions
   - Add new plugin
   - Enter plugin address (provided by backend)
   - Confirm installation

5. User installs plugin in wallet
6. User returns to Mini App
7. User enters plugin address to register
8. Backend registers plugin address
9. Autopay is active

### Step 3: Managing Autopay

- View next charge date
- View plugin address
- Cancel autopay (instructions to remove plugin)
- View payment history

## Wallet-Specific Instructions

### Tonkeeper

1. Open Tonkeeper
2. Go to Settings → Plugins
3. Add Plugin
4. Enter plugin address
5. Review and confirm

### Other Wallets

Instructions will be added as wallet support is tested.

## Cancellation

To cancel autopay:

1. Open wallet
2. Navigate to Plugins
3. Find subscription plugin
4. Remove/Uninstall plugin
5. Return to Mini App and confirm cancellation

**Note**: Simply removing the plugin does not cancel the subscription. The subscription period will continue until expiration, but no new charges will occur.

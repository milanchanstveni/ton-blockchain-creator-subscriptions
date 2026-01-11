# Architecture

## System Overview

TON Creator Subscriptions is a decentralized subscription platform built on TON blockchain with Telegram integration.

## Components

### 1. Smart Contracts (On-Chain)

#### RevenueSplitter
- Distributes received TON to multiple recipients based on basis points
- Max 10 recipients, bps sum must equal 10000
- Supports optional platform fee

#### PlanRegistry
- Stores subscription plans for creators
- Maps creator address -> plan_id -> plan data
- Plan data includes: price, period, splitter address, metadata hash, active flag

#### SubscriptionPlugin
- Wallet V4 plugin for automatic recurring payments
- Enforces charge frequency (once per period)
- Immutable payee address (RevenueSplitter)
- Installed by user in wallet UI (not via TonConnect)

### 2. Backend (Off-Chain)

#### NestJS Application
- REST API for Mini App and Bot
- Chain watcher (polls TON chain for transactions)
- Autopay scheduler (triggers plugin charges)
- Subscription state machine (ACTIVE -> GRACE -> EXPIRED)

#### Database (PostgreSQL)
- Creators, Plans, Splits, Subscriptions, Payments, TelegramGates

### 3. Telegram Bot

- Access management (grant/revoke channel access)
- Creator setup flow
- Channel verification

### 4. Mini App (Frontend)

- React + Vite
- TON Connect for wallet connection
- Telegram WebApp SDK
- Pages: Home, Subscribe, Autopay Setup, Manage, Creator Dashboard

## Data Flow

### Subscription Flow

1. Creator creates plan via Mini App
2. Plan stored on-chain (PlanRegistry) and off-chain (DB)
3. Subscriber opens Mini App, connects wallet
4. Subscriber pays first period manually (transaction to RevenueSplitter)
5. Backend chain watcher detects payment
6. Backend updates subscription status (ACTIVE)
7. Bot grants channel access
8. Subscriber enables autopay (installs plugin in wallet)
9. Backend scheduler triggers charges via external messages to plugin
10. Plugin charges wallet and forwards to RevenueSplitter
11. Backend reconciles and extends subscription

### Access Management

- On payment: Bot creates single-use invite link or adds user
- On expiration: Bot removes user from channel (after grace period)

## Security Considerations

1. **Payment Deduplication**: All payments deduplicated by tx_hash
2. **Plugin Security**: Payee address immutable, charge frequency enforced on-chain
3. **Access Control**: Bot access synchronized with subscription status
4. **Replay Protection**: Nonce-based authentication for API

## Deployment

- Self-hosted with Docker Compose
- PostgreSQL for database
- Optional dev tunneling (ngrok/cloudflared)

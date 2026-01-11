# TON Creator Subscriptions

A complete, self-hostable Telegram Mini App platform for creator subscriptions on The Open Network (TON) blockchain. This project enables creators to monetize their Telegram channels through recurring subscriptions paid in TON, with automatic recurring payments via Wallet V4 subscription plugins.

## 📖 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Configuration Guide](#configuration-guide)
- [External Services Setup](#external-services-setup)
- [Running the Project](#running-the-project)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Development](#development)
- [Troubleshooting](#troubleshooting)
- [Security](#security)
- [License](#license)

## Overview

TON Creator Subscriptions is a decentralized subscription platform that allows creators to:

- **Create subscription plans** with custom pricing and billing periods
- **Configure revenue splits** to distribute payments to multiple recipients
- **Gate Telegram channels** - automatically grant/revoke access based on subscription status
- **Enable autopay** - subscribers can set up automatic recurring payments via Wallet V4 plugins

The platform is built entirely on open-source technologies and runs completely in Docker containers, requiring zero manual setup commands.

### How It Works

1. **Creator** creates a subscription plan via the Mini App
2. **Subscriber** opens the Mini App, connects their wallet, and pays for the first period
3. **Bot** automatically grants access to the creator's Telegram channel
4. **Subscriber** can enable autopay by installing a Wallet V4 subscription plugin
5. **Backend** automatically charges subscribers on each billing period
6. **Access** is automatically revoked if payment fails after a grace period

## Features

- 🎯 **TON-only payments** - Native TON payments (no Jettons in MVP)
- 🔄 **Wallet V4 plugin autopay** - Automatic recurring payments via subscription plugin
- 📱 **Telegram Mini App** - Seamless integration with Telegram
- 🔐 **Secure** - Non-custodial, on-chain verification
- 🚀 **Self-hostable** - Run everything with Docker Compose
- 📊 **Revenue splits** - Support for multiple recipients (up to 10) and platform fees
- ⚡ **Zero-config startup** - Everything runs automatically in Docker
- 🔒 **Access management** - Automatic channel access based on subscription status
- 📈 **State machine** - ACTIVE → GRACE → EXPIRED subscription states

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Telegram Users                        │
└───────────────┬─────────────────────────────────────────┘
                │
                ├───► Telegram Mini App (React + TON Connect)
                │
                └───► Telegram Bot (grammY)
                        │
                        ├───► Channel Access Management
                        └───► Creator Setup Flow
                                │
                                ▼
┌─────────────────────────────────────────────────────────┐
│              Backend (NestJS)                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │   Auth   │  │ Creators │  │Subscriptions│          │
│  └──────────┘  └──────────┘  └──────────┘            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │ Payments │  │  Chain   │  │  Autopay  │            │
│  └──────────┘  └──────────┘  └──────────┘            │
└───────────────┬───────────────────────────────────────┘
                │
                ├───► PostgreSQL Database
                │
                └───► TON Blockchain
                        │
                        ├───► RevenueSplitter Contract
                        ├───► PlanRegistry Contract
                        └───► SubscriptionPlugin Contract
```

### Components

1. **Mini App** (`apps/miniapp`) - React frontend with TON Connect integration
2. **Backend** (`apps/backend`) - NestJS API with chain watcher and autopay scheduler
3. **Bot** (`apps/bot`) - Telegram bot for access management
4. **Contracts** (`contracts/`) - Smart contracts on TON blockchain

## Prerequisites

Before starting, ensure you have:

- **Docker** (version 20.10+) and **Docker Compose** (version 2.0+)
  - Download: https://www.docker.com/products/docker-desktop
  - Verify: `docker --version` and `docker-compose --version`
- **Git** - For cloning the repository
- **Telegram account** - For creating a bot
- **TON wallet** - For testing (Tonkeeper recommended)
  - Download: https://tonkeeper.com/
- **Text editor** - For editing configuration files

## Quick Start

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd ton-creator-subscriptions
```

### Step 2: Configure Environment

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your configuration
# At minimum, you need to set:
# - JWT_SECRET (generate a strong random string)
# - TELEGRAM_BOT_TOKEN (get from @BotFather)
```

### Step 3: Start Everything

```bash
# Start all services
docker-compose up -d

# View logs to verify everything started
docker-compose logs -f
```

**That's it!** All services start automatically:
- ✅ PostgreSQL database starts and becomes ready
- ✅ Backend runs database migrations automatically
- ✅ Bot waits for backend and starts
- ✅ Mini App starts immediately

### Step 4: Verify Installation

```bash
# Check all services are running
docker-compose ps

# Test backend health endpoint
curl http://localhost:3000/health

# Expected response:
# {"status":"ok","timestamp":"2025-01-11T..."}
```

### Access Services

- **Backend API**: http://localhost:3000
- **Mini App**: http://localhost:5173
- **Health Check**: http://localhost:3000/health
- **API Documentation**: See [docs/api.md](docs/api.md)

## Configuration Guide

### Environment Variables

All configuration is done through the `.env` file. Here's what each variable does:

#### Required Variables

```bash
# JWT Secret - Used for authentication tokens
# Generate a strong random string (at least 32 characters)
# You can generate one with: openssl rand -hex 32
JWT_SECRET=your-strong-random-secret-here-minimum-32-characters

# Telegram Bot Token - Get from @BotFather (see External Services Setup)
TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz
```

#### Database Configuration

```bash
# PostgreSQL settings (defaults work for development)
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=ton_subscriptions
POSTGRES_PORT=5432

# Database URL (auto-constructed, but can be overridden)
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/ton_subscriptions
```

#### Backend Configuration

```bash
# Backend port
BACKEND_PORT=3000

# Backend URL (used for webhooks and API calls)
# For production, set to your domain: https://api.yourdomain.com
BACKEND_URL=http://localhost:3000

# Environment
NODE_ENV=production  # or 'development'
```

#### Mini App Configuration

```bash
# Mini App port
MINI_APP_PORT=5173

# Mini App URL (used in Telegram)
# For production, set to your domain: https://app.yourdomain.com
MINI_APP_URL=http://localhost:5173

# TON Connect manifest URL
TON_CONNECT_MANIFEST_URL=http://localhost:3000/.well-known/tonconnect.json
```

#### TON Blockchain Configuration

```bash
# TON network (testnet or mainnet)
TON_NETWORK=testnet

# TON API endpoint
# Testnet: https://testnet.toncenter.com/api/v2
# Mainnet: https://toncenter.com/api/v2
TON_API_URL=https://testnet.toncenter.com/api/v2

# TON API Key (optional, but recommended for rate limits)
# Get from: https://toncenter.com/ (for mainnet) or https://testnet.toncenter.com/ (for testnet)
TON_API_KEY=

# Alternative: Lite server endpoint (if you run your own node)
TON_LITE_SERVER_ENDPOINT=
```

#### Autopay Configuration

```bash
# How often the autopay scheduler runs (in minutes)
AUTOPAY_SCHEDULER_INTERVAL_MINUTES=10

# How early to trigger charges before due date (in minutes)
AUTOPAY_LEAD_TIME_MINUTES=5

# Grace period after subscription expires (in hours)
SUBSCRIPTION_GRACE_PERIOD_HOURS=48
```

#### Platform Fee (Optional)

```bash
# Platform fee recipient address (TON address)
PLATFORM_FEE_ADDRESS=

# Platform fee in basis points (0-10000, where 10000 = 100%)
PLATFORM_FEE_BPS=0
```

#### Telegram Bot Configuration

```bash
# Webhook URL (for production, set to your backend URL + /bot/webhook)
TELEGRAM_BOT_WEBHOOK_URL=

# Webhook secret (optional, for webhook security)
TELEGRAM_BOT_WEBHOOK_SECRET=
```

#### Development Tunneling (Optional)

For local development with Telegram webhooks:

```bash
# ngrok (free plan available)
NGROK_AUTHTOKEN=

# cloudflared (OSS alternative)
CLOUDFLARED_TOKEN=
```

## External Services Setup

### 1. Telegram Bot Setup

**Why you need this:** The bot manages channel access and provides the Mini App link to users.

**Steps:**

1. **Open Telegram** and search for [@BotFather](https://t.me/BotFather)
2. **Start a chat** with BotFather
3. **Create a new bot:**
   ```
   /newbot
   ```
4. **Follow the prompts:**
   - Choose a name for your bot (e.g., "My Subscription Bot")
   - Choose a username (must end in `bot`, e.g., `mysubscription_bot`)
5. **Copy the token** BotFather provides (looks like: `1234567890:ABCdefGHIjklMNOpqrsTUVwxyz`)
6. **Add token to `.env`:**
   ```bash
   TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz
   ```

**Additional Bot Configuration (Optional):**

- **Set bot description:**
  ```
  /setdescription
  ```
  Description: "Subscribe to creators and get access to exclusive content"

- **Set bot commands:**
  ```
  /setcommands
  ```
  Commands:
  ```
  start - Open the Mini App
  creator_setup - Set up your creator account
  ```

**Links:**
- [BotFather](https://t.me/BotFather)
- [Telegram Bot API Documentation](https://core.telegram.org/bots/api)

### 2. TON Testnet Access

**Why you need this:** To test the platform before deploying to mainnet.

**Steps:**

1. **Get testnet TON:**
   - Visit: https://testnet.toncenter.com/
   - Use a testnet faucet to get free testnet TON
   - Or use: https://t.me/testgiver_ton_bot

2. **Get TON API Key (Recommended):**
   - Visit: https://testnet.toncenter.com/
   - Click "Get API Key"
   - Register and get your API key
   - Add to `.env`:
     ```bash
     TON_API_KEY=your-api-key-here
     ```

**Links:**
- [TON Testnet Explorer](https://testnet.tonscan.org/)
- [TON Testnet Center](https://testnet.toncenter.com/)
- [TON Testnet Faucet](https://t.me/testgiver_ton_bot)

### 3. TON Mainnet Setup (Production)

**Why you need this:** For production deployment.

**Steps:**

1. **Get mainnet TON API key:**
   - Visit: https://toncenter.com/
   - Register and get your API key
   - Add to `.env`:
     ```bash
     TON_NETWORK=mainnet
     TON_API_URL=https://toncenter.com/api/v2
     TON_API_KEY=your-mainnet-api-key
     ```

2. **Deploy contracts to mainnet:**
   - See contract deployment instructions in `contracts/` directories
   - Update backend with mainnet contract addresses

**Links:**
- [TON Mainnet Explorer](https://tonscan.org/)
- [TON Center API](https://toncenter.com/)
- [TON Documentation](https://docs.ton.org/)

### 4. Dev Tunneling (Optional, for Local Development)

**Why you need this:** Telegram requires HTTPS for webhooks and Mini Apps. Use tunneling for local development.

#### Option A: ngrok (Free Plan Available)

1. **Sign up:**
   - Visit: https://ngrok.com/
   - Create a free account
   - Get your authtoken from the dashboard

2. **Add to `.env`:**
   ```bash
   NGROK_AUTHTOKEN=your-ngrok-authtoken
   ```

3. **Start ngrok:**
   ```bash
   docker-compose --profile dev-tunnel up ngrok
   ```

**Links:**
- [ngrok Sign Up](https://dashboard.ngrok.com/signup)
- [ngrok Documentation](https://ngrok.com/docs)

#### Option B: cloudflared (Open Source)

1. **Get cloudflared token:**
   - Visit: https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/
   - Create a tunnel and get the token

2. **Add to `.env`:**
   ```bash
   CLOUDFLARED_TOKEN=your-cloudflared-token
   ```

3. **Start cloudflared:**
   ```bash
   docker-compose --profile dev-tunnel up cloudflared
   ```

**Links:**
- [cloudflared Documentation](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/)

### 5. TON Wallet Setup (For Testing)

**Why you need this:** To test subscriptions and payments.

**Recommended Wallets:**

1. **Tonkeeper** (Recommended)
   - Download: https://tonkeeper.com/
   - Available on iOS, Android, and as browser extension
   - Supports Wallet V4 and plugins

2. **Telegram Wallet**
   - Built into Telegram
   - Access via: `@wallet` in Telegram
   - Supports TON Connect

**Links:**
- [Tonkeeper](https://tonkeeper.com/)
- [TON Wallets List](https://ton.org/wallets)

## Running the Project

### Starting Services

```bash
# Start all services in detached mode
docker-compose up -d

# Start and view logs
docker-compose up
```

### Viewing Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f bot
docker-compose logs -f miniapp
docker-compose logs -f postgres
```

### Service Management

```bash
# Restart all services
docker-compose restart

# Restart specific service
docker-compose restart backend

# Stop all services
docker-compose down

# Stop and remove volumes (clean slate)
docker-compose down -v

# Rebuild after code changes
docker-compose up -d --build
```

### Using Makefile (Optional)

```bash
make up          # Start services
make logs        # View logs
make restart     # Restart services
make rebuild     # Rebuild and restart
make down        # Stop services
make clean       # Stop and clean volumes
make health      # Check health status
```

### What Happens Automatically

When you run `docker-compose up -d`:

1. **PostgreSQL** starts and waits to be ready
2. **Backend**:
   - Waits for PostgreSQL to be healthy
   - Automatically runs database migrations (`prisma migrate deploy`)
   - Generates Prisma client
   - Starts NestJS server on port 3000
3. **Bot**:
   - Waits for backend health check
   - Starts Telegram bot
4. **Mini App**:
   - Starts Vite dev server immediately on port 5173

## Project Structure

```
ton-creator-subscriptions/
├── apps/
│   ├── backend/              # NestJS API
│   │   ├── src/
│   │   │   ├── auth/         # Authentication (nonce + JWT)
│   │   │   ├── creators/     # Plans and revenue splits
│   │   │   ├── subscriptions/# Subscription state machine
│   │   │   ├── payments/     # Transaction ingestion
│   │   │   ├── chain/        # TON chain watcher
│   │   │   ├── autopay/      # Autopay scheduler
│   │   │   ├── telegram/     # Bot integration
│   │   │   └── health/       # Health checks
│   │   ├── prisma/           # Database schema and migrations
│   │   ├── Dockerfile
│   │   └── docker-entrypoint.sh
│   ├── bot/                  # Telegram bot (grammY)
│   │   ├── src/
│   │   ├── Dockerfile
│   │   └── docker-entrypoint.sh
│   └── miniapp/              # React Telegram Mini App
│       ├── src/
│       │   ├── pages/        # Home, Subscribe, Autopay
│       │   └── App.tsx
│       └── Dockerfile
├── contracts/
│   ├── splitter/             # RevenueSplitter contract
│   │   ├── contracts/        # FunC source
│   │   ├── wrappers/         # TypeScript wrappers
│   │   └── tests/            # Contract tests
│   ├── registry/             # PlanRegistry contract
│   ├── subscription-plugin/  # SubscriptionPlugin contract
│   └── vendor/               # Vendored OSS contracts
├── packages/
│   └── shared/               # Shared types and validation schemas
├── docs/
│   ├── architecture.md       # System architecture
│   ├── api.md                # API documentation
│   ├── security.md           # Security documentation
│   ├── autopay-ux.md         # Autopay user guide
│   └── ADAPTING_SUBSCRIPTION_PLUGIN.md
├── infra/
│   └── ngrok/                # ngrok configuration
├── docker-compose.yml         # Main Docker Compose file
├── Makefile                   # Convenience commands
├── package.json               # Root package.json (workspaces)
└── README.md                  # This file
```

## API Documentation

The backend provides a REST API for the Mini App and bot. Full API documentation is available in [docs/api.md](docs/api.md).

### Key Endpoints

**Public:**
- `GET /health` - Health check
- `GET /creators/:creator/plans` - Get creator's plans
- `GET /plans/:creator/:planId` - Get specific plan

**Authentication:**
- `POST /auth/nonce` - Get nonce for signature
- `POST /auth/verify` - Verify signature and get JWT

**Creator (requires JWT):**
- `POST /creator/plans` - Create subscription plan
- `PUT /creator/plans/:planId` - Update plan
- `POST /creator/plans/:planId/splits` - Configure revenue splits
- `POST /creator/channel` - Connect Telegram channel

**Subscriber (requires JWT):**
- `POST /subscribe` - Initiate subscription
- `POST /autopay/plugin/init` - Get plugin configuration
- `POST /autopay/plugin/register` - Register plugin address
- `POST /autopay/cancel` - Cancel autopay

**Bot Webhooks:**
- `POST /bot/grant-access` - Grant channel access
- `POST /bot/revoke-access` - Revoke channel access

See [docs/api.md](docs/api.md) for complete API documentation.

## Development

### Making Code Changes

1. **Edit code** in your editor
2. **Rebuild containers:**
   ```bash
   docker-compose up -d --build
   ```
3. **View logs** to verify changes:
   ```bash
   docker-compose logs -f
   ```

### Database Access

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U postgres -d ton_subscriptions

# Run migrations manually (if needed)
docker-compose exec backend npx prisma migrate deploy

# Check migration status
docker-compose exec backend npx prisma migrate status
```

### Testing Contracts

```bash
# Test RevenueSplitter
docker-compose run --rm backend sh -c "cd /app/contracts/splitter && npm test"

# Test PlanRegistry
docker-compose run --rm backend sh -c "cd /app/contracts/registry && npm test"

# Test SubscriptionPlugin
docker-compose run --rm backend sh -c "cd /app/contracts/subscription-plugin && npm test"
```

### Deploying Contracts to Testnet

```bash
# Deploy RevenueSplitter
cd contracts/splitter
npm run deploy:testnet

# Deploy PlanRegistry
cd ../registry
npm run deploy:testnet

# Deploy SubscriptionPlugin (per subscription)
cd ../subscription-plugin
npm run deploy:testnet
```

After deployment, update your backend configuration with the deployed contract addresses.

## Troubleshooting

### Services Won't Start

```bash
# Check logs for errors
docker-compose logs

# Check specific service
docker-compose logs backend
docker-compose logs postgres

# Check service status
docker-compose ps
```

### Database Connection Issues

```bash
# Check PostgreSQL is running
docker-compose ps postgres

# Check PostgreSQL logs
docker-compose logs postgres

# Test database connection
docker-compose exec postgres psql -U postgres -d ton_subscriptions -c "SELECT 1;"

# Verify DATABASE_URL in backend
docker-compose exec backend env | grep DATABASE_URL
```

### Backend Won't Start

```bash
# Check backend logs
docker-compose logs backend

# Check if migrations ran
docker-compose exec backend npx prisma migrate status

# Manually run migrations
docker-compose exec backend npx prisma migrate deploy

# Check environment variables
docker-compose exec backend env | grep -E "JWT_SECRET|DATABASE_URL"
```

### Bot Won't Start

```bash
# Check bot logs
docker-compose logs bot

# Verify TELEGRAM_BOT_TOKEN is set
docker-compose exec bot env | grep TELEGRAM_BOT_TOKEN

# Check if backend is accessible from bot
docker-compose exec bot wget -q --spider http://backend:3000/health
```

### Port Conflicts

If ports are already in use:

```bash
# Check what's using the ports
lsof -i :3000  # Backend
lsof -i :5173  # Mini App
lsof -i :5432  # PostgreSQL

# Change ports in .env
BACKEND_PORT=3001
MINI_APP_PORT=5174
POSTGRES_PORT=5433

# Restart services
docker-compose down
docker-compose up -d
```

### Mini App Not Loading

```bash
# Check Mini App logs
docker-compose logs miniapp

# Verify environment variables
docker-compose exec miniapp env | grep VITE_

# Check if backend is accessible
curl http://localhost:3000/health
```

### Migration Errors

```bash
# Reset database (WARNING: Deletes all data)
docker-compose down -v
docker-compose up -d

# Or manually reset migrations
docker-compose exec backend npx prisma migrate reset
```

## Security

### Important Security Considerations

1. **Autopay Plugin Risk**
   - The Wallet V4 subscription plugin allows automatic transfers without user confirmation
   - Users must understand they're granting permission for automatic charges
   - See [docs/autopay-ux.md](docs/autopay-ux.md) for user warnings

2. **Payment Deduplication**
   - All payments are deduplicated by transaction hash
   - Prevents replay attacks

3. **Access Control**
   - Bot access is synchronized with subscription status
   - Access is automatically revoked after grace period

4. **JWT Security**
   - Use a strong, random `JWT_SECRET` (minimum 32 characters)
   - Never commit `.env` file to version control
   - Rotate secrets regularly in production

5. **Database Security**
   - Use strong PostgreSQL passwords in production
   - Don't expose PostgreSQL port publicly
   - Use SSL connections in production

See [docs/security.md](docs/security.md) for detailed threat model and mitigations.

## Documentation

- [Architecture](docs/architecture.md) - System design and data flows
- [API Reference](docs/api.md) - Complete REST API documentation
- [Security](docs/security.md) - Threat model and security measures
- [Autopay UX Guide](docs/autopay-ux.md) - User guide for autopay setup
- [Adapting Subscription Plugin](docs/ADAPTING_SUBSCRIPTION_PLUGIN.md) - Plugin implementation guide

## License

AGPL-3.0 - See [LICENSE](LICENSE) file.

This project includes code adapted from `ton-blockchain/wallet-contract` (MIT License). See [NOTICE](NOTICE) for details.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Support

- **GitHub Issues**: For bug reports and feature requests
- **Telegram Community**: [TON Builders](https://t.me/tonbuild)
- **TON Documentation**: [docs.ton.org](https://docs.ton.org/)

## Disclaimer

This software is provided "as is" without warranty. Users are responsible for:

- Understanding the risks of using Wallet V4 subscription plugins
- Verifying contract addresses before enabling autopay
- Securing their environment variables and secrets
- Testing thoroughly before production use

Always verify contract addresses and amounts before enabling autopay. The subscription plugin allows automatic transfers without confirmation after initial approval.

---

**Ready to start?** Follow the [Quick Start](#quick-start) section above!

# API Documentation

## Base URL

```
http://localhost:3000
```

## Authentication

Most endpoints require JWT authentication. Obtain a token via `/auth/verify`.

### Headers

```
Authorization: Bearer <jwt_token>
```

## Endpoints

### Public

#### GET /health
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-01-11T00:00:00.000Z"
}
```

#### GET /creators/:creator/plans
Get all plans for a creator.

**Parameters:**
- `creator` (path): Creator wallet address

**Response:**
```json
[
  {
    "planId": 1,
    "priceNanoTon": "10000000000",
    "periodSeconds": 2592000,
    "splitterAddress": "EQ...",
    "metadataHash": "...",
    "active": true
  }
]
```

#### GET /plans/:creator/:planId
Get a specific plan.

**Parameters:**
- `creator` (path): Creator wallet address
- `planId` (path): Plan ID

#### GET /subscriptions/:creator/:planId?subscriber=...
Get subscription status.

**Parameters:**
- `creator` (path): Creator wallet address
- `planId` (path): Plan ID
- `subscriber` (query): Subscriber wallet address

### Authentication

#### POST /auth/nonce
Get a nonce for authentication.

**Response:**
```json
{
  "nonce": "random-string",
  "expiresAt": "2025-01-11T00:05:00.000Z"
}
```

#### POST /auth/verify
Verify signature and get JWT token.

**Body:**
```json
{
  "address": "EQ...",
  "signature": "...",
  "message": "nonce-message"
}
```

**Response:**
```json
{
  "token": "jwt-token",
  "expiresIn": "7d"
}
```

### Creator Endpoints

#### POST /creator/plans
Create a new plan.

**Body:**
```json
{
  "planId": 1,
  "priceNanoTon": "10000000000",
  "periodSeconds": 2592000,
  "metadataHash": "..."
}
```

#### PUT /creator/plans/:planId
Update a plan.

#### POST /creator/plans/:planId/splits
Set revenue splits.

**Body:**
```json
{
  "recipients": [
    {
      "recipientWallet": "EQ...",
      "bps": 7000
    },
    {
      "recipientWallet": "EQ...",
      "bps": 3000
    }
  ],
  "platformFeeBps": 0
}
```

#### POST /creator/channel
Set Telegram channel for gating.

**Body:**
```json
{
  "channelId": "-1001234567890"
}
```

### Subscriber Endpoints

#### POST /subscribe
Initiate subscription (returns payment params).

**Body:**
```json
{
  "creatorWallet": "EQ...",
  "planId": 1
}
```

**Response:**
```json
{
  "splitterAddress": "EQ...",
  "amountNanoTon": "10000000000",
  "payload": "..."
}
```

#### POST /autopay/plugin/init
Get plugin configuration.

**Body:**
```json
{
  "creatorWallet": "EQ...",
  "planId": 1
}
```

**Response:**
```json
{
  "pluginAddress": "EQ...",
  "payeeAddress": "EQ...",
  "amountNanoTon": "10000000000",
  "periodSeconds": 2592000,
  "instructions": "..."
}
```

#### POST /autopay/plugin/register
Register plugin address after installation.

**Body:**
```json
{
  "creatorWallet": "EQ...",
  "planId": 1,
  "pluginAddress": "EQ..."
}
```

#### POST /autopay/cancel
Cancel autopay.

**Body:**
```json
{
  "creatorWallet": "EQ...",
  "planId": 1
}
```

### Bot Webhooks

#### POST /bot/grant-access
Grant channel access (called by bot).

**Body:**
```json
{
  "creatorWallet": "EQ...",
  "subscriberWallet": "EQ...",
  "planId": 1
}
```

#### POST /bot/revoke-access
Revoke channel access (called by bot).

**Body:**
```json
{
  "creatorWallet": "EQ...",
  "subscriberWallet": "EQ...",
  "planId": 1
}
```

## Error Responses

All errors follow this format:

```json
{
  "statusCode": 400,
  "message": "Error message",
  "error": "Bad Request"
}
```

Common status codes:
- `400`: Bad Request
- `401`: Unauthorized
- `404`: Not Found
- `500`: Internal Server Error

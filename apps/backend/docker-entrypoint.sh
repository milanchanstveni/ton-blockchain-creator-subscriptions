#!/bin/sh
set -e

echo "=== TON Creator Subscriptions Backend ==="
echo "Waiting for PostgreSQL to be ready..."

# Wait for PostgreSQL
MAX_RETRIES=30
RETRY_COUNT=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
  if pg_isready -h postgres -U ${POSTGRES_USER:-postgres} -d ${POSTGRES_DB:-ton_subscriptions} > /dev/null 2>&1; then
    echo "✓ PostgreSQL is ready!"
    break
  fi
  echo "  Waiting for PostgreSQL... (attempt $((RETRY_COUNT + 1))/$MAX_RETRIES)"
  sleep 1
  RETRY_COUNT=$((RETRY_COUNT + 1))
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
  echo "✗ PostgreSQL did not become ready in time"
  exit 1
fi

echo "Running database migrations..."
cd /app

# Run migrations (idempotent - safe to run multiple times)
if npx prisma migrate deploy; then
  echo "✓ Migrations applied successfully"
else
  echo "⚠ Migrations may have already been applied (this is OK)"
fi

# Generate Prisma client (if not already generated)
if npx prisma generate; then
  echo "✓ Prisma client generated"
else
  echo "⚠ Prisma client generation had issues (may already be generated)"
fi

echo "Starting backend server..."
exec "$@"

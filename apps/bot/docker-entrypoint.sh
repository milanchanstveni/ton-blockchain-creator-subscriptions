#!/bin/sh
set -e

echo "=== TON Creator Subscriptions Bot ==="
echo "Waiting for backend to be ready..."

# Wait for backend
MAX_RETRIES=30
RETRY_COUNT=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
  if wget -q --spider http://backend:3000/health 2>/dev/null || curl -f http://backend:3000/health >/dev/null 2>&1; then
    echo "✓ Backend is ready!"
    break
  fi
  echo "  Waiting for backend... (attempt $((RETRY_COUNT + 1))/$MAX_RETRIES)"
  sleep 2
  RETRY_COUNT=$((RETRY_COUNT + 1))
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
  echo "⚠ Backend did not become ready in time, starting bot anyway..."
fi

echo "Starting Telegram bot..."
exec "$@"

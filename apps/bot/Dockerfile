FROM node:18-alpine

WORKDIR /app

# Install dependencies for health checks
RUN apk add --no-cache bash wget curl

# Copy root package files
COPY package*.json ./
COPY .npmrc* ./

# Copy workspace package files
COPY apps/bot/package*.json ./apps/bot/

# Install dependencies
RUN npm ci

# Copy source code
COPY apps/bot ./apps/bot

# Copy entrypoint script
COPY apps/bot/docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

WORKDIR /app/apps/bot

ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["npm", "run", "start:dev"]

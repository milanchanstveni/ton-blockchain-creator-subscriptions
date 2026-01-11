FROM node:18-alpine

WORKDIR /app

# Copy root package files
COPY package*.json ./
COPY .npmrc* ./

# Copy workspace package files
COPY apps/miniapp/package*.json ./apps/miniapp/

# Install dependencies
RUN npm ci

# Copy source code
COPY apps/miniapp ./apps/miniapp

WORKDIR /app/apps/miniapp

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "--port", "5173"]

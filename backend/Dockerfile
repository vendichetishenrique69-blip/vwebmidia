FROM node:20.14.0-alpine

WORKDIR /app

# Copy package files from backend
COPY backend/package*.json ./

# Install dependencies (production only)
RUN npm ci --omit=dev

# Copy backend source code
COPY backend/src ./src
COPY backend/tsconfig.json ./

# Build TypeScript
RUN npm run build

# Expose port
EXPOSE 3000

# Start server
CMD ["npm", "start"]

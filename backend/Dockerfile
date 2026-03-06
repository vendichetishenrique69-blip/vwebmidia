FROM node:20.14.0-alpine

WORKDIR /app

# Cache bust for full rebuild - 2026-03-06T20:10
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

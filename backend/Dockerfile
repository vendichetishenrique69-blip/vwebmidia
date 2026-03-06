FROM node:20.14.0-alpine AS builder

WORKDIR /app

# Install all dependencies needed to compile TypeScript.
COPY backend/package*.json ./
COPY backend/tsconfig.json ./
RUN npm ci

# Copy source and build the app.
COPY backend/src ./src
RUN npm run build

FROM node:20.14.0-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

# Install only runtime dependencies for the final image.
COPY backend/package*.json ./
RUN npm ci --omit=dev

# Copy compiled output from the builder stage.
COPY --from=builder /app/dist ./dist

EXPOSE 3000

# Start directly with Node to avoid npm runtime warnings.
CMD ["node", "dist/server.js"]

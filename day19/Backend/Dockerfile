/**
 * Dockerfile for Specter Backend - Phase 11
 *
 * Multi-stage build for optimal production image:
 * 1. Builder stage: Install dependencies and build
 * 2. Runner stage: Minimal Node runtime for production
 */

# ============================
# Stage 1: Builder
# ============================
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies first for caching
COPY package.json package-lock.json* ./

# Install production dependencies
RUN npm ci --omit=dev

# Copy source code
COPY . .

# Run TypeScript check if needed (project is CommonJS, so skip)
# RUN npm run build

# ============================
# Stage 2: Runner (Production)
# ============================
FROM node:20-alpine AS runner

WORKDIR /app

# Set environment to production
ENV NODE_ENV=production
ENV PORT=5000

# Create non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy built application from builder stage
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/src ./src
COPY --from=builder /app/.env ./.env 2>/dev/null || true
COPY --from=builder /app/.env.example ./.env.example 2>/dev/null || true

# Set correct ownership
RUN chown -R appuser:appgroup /app

# Switch to non-root user
USER appuser

# Expose API endpoint
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api/health || exit 1

# Start the application
CMD ["node", "src/server.js"]
# ── Stage 1: Build frontend ──────────────────────
FROM node:22-slim AS client-build

WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# ── Stage 2: Production server ───────────────────
FROM node:22-slim

WORKDIR /app

# Install backend dependencies
COPY backend/package*.json ./
RUN npm install --omit=dev

# Copy backend source
COPY backend/src/ ./backend/src/

# Copy built frontend into the backend container
COPY --from=client-build /app/frontend/dist ./frontend/dist

# Create logs directory
RUN mkdir -p backend/logs

EXPOSE 5000

CMD ["node", "backend/src/server.js"]

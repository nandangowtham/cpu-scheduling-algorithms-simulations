
# Stage 1: Build React frontend
FROM node:22-bookworm AS frontend-build

WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build


# Stage 2: Compile the C scheduler
FROM gcc:12-bookworm AS c-build

WORKDIR /app

COPY c_api/ ./c_api/
COPY process.c process.h ./
COPY queue.c queue.h ./
COPY scheduling.c scheduling.h ./
COPY resource.c resource.h ./
COPY main.c ./

RUN gcc -std=c11 -O2 -Wall -Wextra \
    -o /app/c_api/api_runner \
    /app/c_api/api_runner.c \
    /app/process.c \
    /app/queue.c \
    /app/scheduling.c \
    /app/resource.c \
    -lm


# Stage 3: Run backend and serve frontend
FROM node:22-bookworm-slim

WORKDIR /app/backend

COPY backend/package*.json ./
RUN npm ci --omit=dev

COPY backend/ ./

# Copy compiled C executable
COPY --from=c-build /app/c_api/api_runner /app/c_api/api_runner

# Copy built frontend
COPY --from=frontend-build /app/frontend/dist /app/frontend/dist

ENV NODE_ENV=production
ENV PORT=10000

EXPOSE 10000

CMD ["npm", "start"]

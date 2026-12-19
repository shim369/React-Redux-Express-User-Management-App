# Builds the app and the API into one image, served from one origin.
FROM node:24-slim AS frontend
WORKDIR /build
COPY user-management-system/package*.json ./
RUN npm ci
COPY user-management-system ./
RUN npm run build

FROM node:24-slim AS backend
WORKDIR /build
COPY ums-backend/package*.json ./
RUN npm ci
COPY ums-backend ./
RUN npm run build

FROM node:24-slim
ENV NODE_ENV=production FRONTEND_DIR=/app/public
WORKDIR /app
COPY ums-backend/package*.json ./
RUN npm ci --omit=dev
COPY ums-backend/db ./db
COPY --from=backend /build/dist ./dist
COPY --from=frontend /build/dist ./public
USER node
EXPOSE 4000
CMD ["sh", "-c", "node dist/migrate.js && exec node dist/server.js"]

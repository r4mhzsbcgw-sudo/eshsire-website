FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY services/ru-leads ./services/ru-leads
USER node
ENV RU_LEAD_PORT=3195
CMD ["node","services/ru-leads/run.mjs","serve"]


FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install --omit=dev

COPY services/auth/package.json ./services/auth/package.json
RUN cd services/auth && npm install --omit=dev

COPY services/auth ./services/auth
COPY shared ./shared

WORKDIR /app/services/auth

CMD ["npm", "start"]

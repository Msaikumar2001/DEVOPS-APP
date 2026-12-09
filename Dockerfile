FROM node:22-alpine AS test
WORKDIR /app
COPY . .
RUN npm test

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
ENV PORT=3000
WORKDIR /app
COPY --from=test --chown=node:node /app/server.js ./server.js
COPY --from=test --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]

FROM node:24-bookworm-slim
WORKDIR /app
COPY --chown=node:node *.mjs package.json ./
COPY --chown=node:node dist/ ./dist/
RUN mkdir -p /data && chown node:node /data
ENV NODE_ENV=production PORT=4173 DATA_DIR=/data
USER node
EXPOSE 4173
CMD ["node","serve.mjs"]

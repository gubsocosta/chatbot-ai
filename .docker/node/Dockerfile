ARG NODE_VERSION=lts

FROM node:${NODE_VERSION}-alpine

ENV TZ=UTC

RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone \
    && npm install -g npm \
    && npm install -g pnpm \
    && corepack enable \
    && corepack prepare yarn@stable --activate

WORKDIR /app

RUN addgroup -g 1001 appuser && \
    adduser -D -u 1001 -G appuser appuser && \
    mkdir -p /home/appuser && \
    chown -R appuser:appuser /home/appuser /app

USER appuser

EXPOSE 5173

CMD ["tail", "-f", "/dev/null"] 
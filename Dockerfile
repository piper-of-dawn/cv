FROM node:22-bookworm-slim

ARG CODEX_VERSION=0.180.0
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       ca-certificates chromium fonts-liberation gh git poppler-utils python3 python3-bs4 \
    && rm -rf /var/lib/apt/lists/* \
    && npm install --global --no-audit --no-fund "@openai/codex@${CODEX_VERSION}"

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY scripts/tailor-cv-server.py /app/scripts/
COPY deploy/tailor-cv/config.toml /opt/tailor-cv/config.toml
COPY deploy/tailor-cv/SKILL.md /opt/tailor-cv/skill/SKILL.md
COPY deploy/tailor-cv/entrypoint.sh /opt/tailor-cv/entrypoint.sh
RUN chmod 0444 /opt/tailor-cv/config.toml /opt/tailor-cv/skill/SKILL.md \
    && install -d -m 700 -o node -g node /state /state/codex /state/codex/skills \
    && touch /state/.initialized \
    && chown node:node /state/.initialized

ENV PYTHONUNBUFFERED=1 HOME=/state
USER node
EXPOSE 18764
ENTRYPOINT ["/bin/sh", "/opt/tailor-cv/entrypoint.sh"]
CMD ["python3", "/app/scripts/tailor-cv-server.py", "--bind", "0.0.0.0", "--state-dir", "/state"]

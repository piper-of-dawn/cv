#!/bin/sh
set -eu
umask 077
mkdir -p /state/codex/skills
ln -sfn /opt/tailor-cv/config.toml /state/codex/config.toml
ln -sfn /opt/tailor-cv/skill /state/codex/skills/tailor-cv
exec "$@"

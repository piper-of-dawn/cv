#!/bin/sh
set -eu
: "${CV_IMAGE:?Set the image tag built by Jenkins}"
: "${CV_CODEX_AUTH_FILE:?Bind the Codex auth JSON credential}"
: "${CV_GITHUB_TOKEN:?Bind a GitHub token with write access to the CV repo}"
: "${CV_API_TOKEN:?Bind the CV API bearer token}"
test "${#CV_API_TOKEN}" -ge 32
test -s "$CV_CODEX_AUTH_FILE"

docker volume create tailor-cv-state >/dev/null

write_state_file() {
    docker run --rm --interactive --network none \
        --mount type=volume,source=tailor-cv-state,target=/state \
        "$CV_IMAGE" sh -eu -c '
            umask 077
            destination="/state/$1"
            incoming=$(mktemp /state/.credential.XXXXXXXX)
            trap '\''rm -f -- "$incoming"'\'' EXIT
            cat > "$incoming"
            test -s "$incoming"
            if [ "$1" != codex/auth.json ] || [ ! -s "$destination" ]; then
                mv -f -- "$incoming" "$destination"
            fi
        ' sh "$1"
}

write_state_file codex/auth.json < "$CV_CODEX_AUTH_FILE"
printf '%s\n' "$CV_GITHUB_TOKEN" | write_state_file github-token
printf '%s\n' "$CV_API_TOKEN" | write_state_file token

docker compose up --detach --no-build --wait --wait-timeout 75 cv

# Exercise Codex, the role build, and the PDF check without publishing a test CV.
python3 - <<'PY'
import json
import os
from urllib.request import Request, urlopen

payload = {
    'publish': False,
    'job_description': (
        'A quantitative developer maintains derivatives pricing and counterparty credit risk models. '
        'The role requires C++, Python, Linux and experience developing reliable financial computation systems.'
    ),
}
request = Request('http://127.0.0.1:18764/v1/tailor', data=json.dumps(payload).encode(), headers={
    'Authorization': 'Bearer ' + os.environ['CV_API_TOKEN'],
    'Content-Type': 'application/json',
})
with urlopen(request, timeout=360) as response:
    if json.load(response).get('status') != 'draft_verified':
        raise SystemExit('CV draft smoke test failed')
print('Verified a Codex draft and its one-page A4 PDF')
PY

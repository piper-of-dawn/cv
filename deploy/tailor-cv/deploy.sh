#!/bin/sh
set -eu
: "${CV_IMAGE:?Set the pulled Docker Hub image}"
: "${CV_GITHUB_TOKEN:?Bind a GitHub token with write access to the CV repo}"
: "${CV_API_TOKEN:?Bind the CV API bearer token}"
test "${#CV_API_TOKEN}" -ge 32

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
            mv -f -- "$incoming" "$destination"
        ' sh "$1"
}

printf '%s\n' "$CV_GITHUB_TOKEN" | write_state_file github-token
printf '%s\n' "$CV_API_TOKEN" | write_state_file token

if ! docker run --rm --network none \
    --mount type=volume,source=tailor-cv-state,target=/state \
    "$CV_IMAGE" test -s /state/codex/auth.json; then
    printf '%s\n' 'Complete the one-time Codex sign-in shown in the Jenkins console.'
    docker run --rm --mount type=volume,source=tailor-cv-state,target=/state \
        --env CODEX_HOME=/state/codex "$CV_IMAGE" codex login --device-auth
fi

CV_SECCOMP_PROFILE="$PWD/.cv-seccomp.json"
export CV_SECCOMP_PROFILE
python3 deploy/tailor-cv/seccomp-profile.py "$CV_SECCOMP_PROFILE"
docker compose up --detach --no-build --wait --wait-timeout 75 cv

# Exercise Codex, the role build, and the PDF check without publishing a test CV.
python3 - <<'PY'
import json
import os
from urllib.request import Request, urlopen

payload = {
    'publish': False,
    'job_description': (
        'Example Bank needs a quantitative developer to maintain derivatives pricing and counterparty credit risk models. '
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

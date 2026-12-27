#!/usr/bin/env python3
"""Keep Docker's default filter while allowing Codex's unprivileged user sandbox."""

import argparse
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen

SOURCE = 'https://raw.githubusercontent.com/moby/profiles/8c7b0d245fcc96dcb12ded02e1c2a976933cda90/seccomp/default.json'
SHA256 = '3320527d4568265ac97a077609b1bfd4cfd0d789eeb9239b7e094b1526675406'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    with urlopen(SOURCE, timeout=15) as response:
        baseline = response.read()
    if hashlib.sha256(baseline).hexdigest() != SHA256:
        raise SystemExit('Docker default seccomp profile checksum mismatch')
    profile = json.loads(baseline)
    # Codex invokes bubblewrap inside the container. Host capabilities remain dropped.
    profile['syscalls'].append({
        'names': ['clone', 'mount', 'pivot_root', 'setns', 'umount2', 'unshare'],
        'action': 'SCMP_ACT_ALLOW',
    })
    args.output.write_text(json.dumps(profile, indent=2) + '\n')


if __name__ == '__main__':
    main()

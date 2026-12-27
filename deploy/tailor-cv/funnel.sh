#!/bin/sh
set -eu

dns_name=$(tailscale status --json | python3 -c 'import json, sys; print(json.load(sys.stdin)["Self"]["DNSName"].rstrip("."))')
test "$dns_name" = archmachine.tail52f8da.ts.net
port=10000
target=http://127.0.0.1:18764

# Protect any existing service on this port, including a private Serve route.
serve_config=$(tailscale serve status --json)
route_state=$(printf '%s' "$serve_config" | python3 -c '
import json, sys
config = json.load(sys.stdin) or {}
host, port, target = sys.argv[1:]
key = f"{host}:{port}"
if port not in (config.get("TCP") or {}):
    print("free")
elif (config.get("Web") or {}).get(key, {}).get("Handlers", {}).get("/", {}).get("Proxy") == target:
    print("public" if (config.get("AllowFunnel") or {}).get(key) else "private")
else:
    sys.exit(f"Tailscale port {port} is already in use by another service")
' "$dns_name" "$port" "$target")

if [ "$route_state" != public ]; then
    tailscale funnel --bg --https="$port" "$target"
fi

tailscale funnel status --json | python3 -c '
import json, sys
config = json.load(sys.stdin)
if not (config.get("AllowFunnel") or {}).get(sys.argv[1]):
    sys.exit("Tailscale has not enabled public access on the CV endpoint")
' "$dns_name:$port"

base="https://$dns_name:$port"
health=$(curl --fail --silent --show-error --retry 8 --retry-all-errors --retry-delay 3 --max-time 8 "$base/health")
printf '%s' "$health" | python3 -c 'import json, sys; assert json.load(sys.stdin)["status"] == "ready"'
status=$(curl --silent --show-error --max-time 8 --output /dev/null --write-out '%{http_code}' -X POST "$base/v1/tailor")
test "$status" = 401
printf 'Verified public endpoint %s/v1/tailor and its bearer-token gate\n' "$base"

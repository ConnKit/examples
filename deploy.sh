#!/bin/sh
# Publishes every site in dist. Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID.
set -eu
for config in dist/*/wrangler.json; do
  pnpm exec wrangler deploy --config "$config" "$@"
done

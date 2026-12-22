#!/bin/sh
# Copia web/ a dist/ (sin lo que es solo de Netlify) y publica en Cloudflare.
set -e
cd "$(dirname "$0")"
rm -rf dist && mkdir dist
(cd ../web && tar cf - --exclude=node_modules --exclude=netlify --exclude=netlify.toml --exclude=package.json --exclude=package-lock.json .) | (cd dist && tar xf -)
cp _headers dist/_headers
npx --yes wrangler@3.114.0 deploy "$@"

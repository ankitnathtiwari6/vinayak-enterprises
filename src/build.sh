#!/bin/sh
# Rebuilds walkthrough/app.js. Needs: npm i three esbuild
cd "$(dirname "$0")/.." && npx esbuild src/viewer.js --bundle --minify --format=esm --target=es2022 --outfile=walkthrough/app.js

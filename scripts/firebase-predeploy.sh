#!/usr/bin/env bash
set -e

# GitHub Actions already runs tests/build as separate workflow steps before deploying.
if [ "$CI" = "true" ]; then
  echo "CI detected — skipping predeploy checks (already run in workflow steps)."
  exit 0
fi

npm run test
npm run test:e2e
npm run build

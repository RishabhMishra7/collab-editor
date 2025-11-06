#!/usr/bin/env bash
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
echo "Generating initial commits in $ROOT"
cd "$ROOT"
git init
git checkout -b main
git add .
git commit -m "chore: initial project skeleton (server + client + docs)"
git branch -M main
echo "Initial commit created."

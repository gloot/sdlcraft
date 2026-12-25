#!/usr/bin/env bash
set -euo pipefail
SOURCE="$(cd "$(dirname "$0")/.." && pwd)"
exec powershell.exe -NoProfile -File "$SOURCE/scripts/install-global.ps1"

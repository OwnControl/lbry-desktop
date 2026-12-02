#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
sdk_version="$(node -p "require(process.argv[1]).lbrySettings.lbrynetDaemonVersion" "$root/package.json")"
# Keep the source, compatibility patch and requirements in sync with downloadDaemon.js.
test "$sdk_version" = 0.113.0
python3 -c 'import platform, sys; assert sys.platform == "darwin" and platform.machine() == "arm64" and sys.version_info[:2] == (3, 10), "Use native macOS ARM64 Python 3.10"'

work_dir="$(mktemp -d)"
trap 'rm -rf "$work_dir"' EXIT
curl --fail --location --retry 3 \
  "https://codeload.github.com/lbryio/lbry-sdk/tar.gz/a2da86d4b576bf316560a123cb568d8e1826d5b3" \
  --output "$work_dir/sdk.tar.gz"
mkdir "$work_dir/sdk"
tar -xzf "$work_dir/sdk.tar.gz" -C "$work_dir/sdk" --strip-components=1

python3 -m venv "$work_dir/venv"
python="$work_dir/venv/bin/python"
"$python" -m pip install -r "$root/build/lbrynet-macos-arm64.txt"
cd "$work_dir/sdk"
patch -p1 < "$root/build/lbrynet-python310.patch"
MACOSX_DEPLOYMENT_TARGET=14.0 "$python" -m PyInstaller --onefile --target-architecture arm64 \
  --name lbrynet-arm64 --paths . lbry/extras/cli.py
lipo -verify_arch arm64 dist/lbrynet-arm64
LBRY_DATA_DIR="$work_dir/data" LBRY_WALLET_DIR="$work_dir/wallet" LBRY_DOWNLOAD_DIR="$work_dir/downloads" \
  dist/lbrynet-arm64 --version | grep -Fx "lbrynet $sdk_version"
mkdir -p "$root/static/daemon"
install -m 755 dist/lbrynet-arm64 "$root/static/daemon/lbrynet-arm64"

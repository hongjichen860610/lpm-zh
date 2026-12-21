#!/bin/zsh
set -eu
cd "${0:A:h:h}"
if [[ -f .phase0/env ]]; then
  source .phase0/env
  export CARGO_TARGET_DIR="$P/phase3c/target"
fi
cd desktop/frontend
export LPM_ZH_PERSONAL=1 VITE_LPM_ZH_PERSONAL=1 LPM_VERSION=0.7.96
export LPM_CLI_VERSION="$(awk -F '"' '/^version = / { print $2; exit }' ../../cli/Cargo.toml)"
npm run tauri build -- --bundles app --config src-tauri/tauri.personal.conf.json
app="${CARGO_TARGET_DIR:-$PWD/src-tauri/target}/release/bundle/macos/lpm 中文版.app"
codesign --force --deep --sign - --entitlements src-tauri/entitlements.plist "$app"
codesign --verify --deep --strict "$app"
printf '已构建 %s\n' "$app"

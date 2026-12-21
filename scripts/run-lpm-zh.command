#!/bin/zsh
set -eu
base="${0:A:h:h}/.phase0/phase2"
app="${0:A:h:h}/.phase0/phase4/lpm.app/Contents/MacOS/lpm-desktop"
if [[ ! -x "$app" ]]; then
  echo "未找到阶段 4 应用，请先按 BUILD.zh-CN.md 构建。"
  exit 1
fi
export LPM_ZH_AGENT_HOME="$HOME"
codex_bin="/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS"
if ! command -v codex >/dev/null && [[ -x "$codex_bin/codex" ]]; then
  export PATH="$PATH:$codex_bin"
fi
export HOME="$base/home" CFFIXED_USER_HOME="$base/home" LPM_DIR="$base/home/.lpm"
mkdir -p "$LPM_DIR"
if [[ ! -e "$HOME/.zshrc" && ! -L "$HOME/.zshrc" ]]; then
  cp "${0:A:h}/lpm-zh-agents.zsh" "$HOME/.zshrc"
fi
cd "$HOME"
exec "$app"

# macOS 原版基线

2026-12-19 核验 GitHub 最新正式版 v0.7.96，提交 15fc84926e6dea087863ac5a3c1d00b398d48a28。构建使用同一提交的官方源码归档，git get-tar-commit-id 核对过归档头。工具链、日志和测试数据位于本机 .phase0，未纳入版本控制。

Apple Silicon，Node 22.24.0，Rust 1.100.1（minimal，含 Cargo），Go 1.26.6。默认 SDK 27.0 的 libSystem.B.tbd 报 unknown architecture，指定本机 26.5 后链接通过。Go 官方代理超时，改用 goproxy.cn、goproxy.io 依次回退，保留 go.sum。其他机器可直接用可达的官方源。

在干净标签上复现，先准备上述工具，再从仓库根目录执行。当前 Mac 可在同一 shell 中先执行 source .phase0/env 复用工具链。路径按本机 SDK 调整。

```sh
export SDKROOT=/Library/Developer/CommandLineTools/SDKs/MacOSX26.5.sdk
export CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0
cd desktop/frontend
npm ci --no-audit --no-fund
npm run build
npm test -- agentLaunchModel.test agentModelSwitch.test agentModelCatalog.test codexModelSwitch.test
npm run tauri build -- --bundles app
```

Tauri 自动执行 build:all，包含 CLI、Tailnet、前端。默认开发包版本为 0.0.1，CLI 独立版本为 0.76.2。若需复现发布版本号，按 .github/workflows/release.yml 使用下列命令，不注入遥测或发布密钥。

```sh
LPM_VERSION=0.7.96 LPM_CLI_TARGET=aarch64-apple-darwin npm run tauri build -- --bundles app --config '{"version":"0.7.96"}'
```

本机 npm ci 41.2 秒，前端构建 6.7 秒（有分块大小警告），独立 CLI 构建 15.0 秒。锁文件以官方标签为准。

成功的 Tauri 构建耗时 4 分 10.69 秒（已有缓存，首次 Go 代理超时耗时另计）。产物位于 .phase0/target/release/bundle/macos/lpm.app，83.73 MiB。构建结束时 .phase0 占用约 5.3 GiB，含 2.2 GiB target。没有安装到 Applications。不要直接启动此原版包，复测时从仓库根目录执行以下命令并在测试后退出。

```sh
P="$PWD/.phase0"
HOME="$P/home" CFFIXED_USER_HOME="$P/home" LPM_DIR="$P/home/.lpm" "$P/target/release/bundle/macos/lpm.app/Contents/MacOS/lpm-desktop"
```

## 阶段 3B 本机启动

从项目根目录执行 ./scripts/run-lpm-zh.command。脚本使用 .phase0/phase2/home 和 .phase0/phase3b/lpm.app。原版仍在上面的阶段 0 路径。重新构建时用独立 target 目录保护原版，构建后将产物放到脚本对应位置。

```sh
source .phase0/env
export CARGO_TARGET_DIR="$P/phase3b/target"
cd desktop/frontend
npm ci --no-audit --no-fund
npm run tauri build -- --bundles app
mkdir -p "$P/phase3b"
ditto "$CARGO_TARGET_DIR/release/bundle/macos/lpm.app" "$P/phase3b/lpm.app"
```

启动脚本在测试 HOME 没有 .zshrc 时放入 scripts/lpm-zh-agents.zsh。交互式 zsh 中直接运行 claude 或 codex 时，命令及其子进程使用日常 HOME，能读写日常 Agent 配置与会话。LPM_DIR 保持隔离。绝对路径启动、其他 Shell 和后台进程不会经过这两个函数。清理测试目录前请先备份需要的测试项目配置。

## 阶段 3C 本机启动

从项目根目录执行 ./scripts/run-lpm-zh.command。脚本使用 .phase0/phase3c/lpm.app，并继续使用隔离的 .phase0/phase2/home。独立 target 目录保护原版和阶段 3B 构建。

构建命令如下。

source .phase0/env
export CARGO_TARGET_DIR="$P/phase3c/target"
cd desktop/frontend
npm run tauri build -- --bundles app
mkdir -p "$P/phase3c"
ditto "$CARGO_TARGET_DIR/release/bundle/macos/lpm.app" "$P/phase3c/lpm.app"

3C 冒烟测试使用 .phase0/phase3c/smoke-home，与启动脚本的测试 HOME 分开。

## 阶段 3D 本机启动

从项目根目录构建，复用 3C 的增量编译目录，保留已复制出的 3C 应用包。

```sh
source .phase0/env
export CARGO_TARGET_DIR="$P/phase3c/target"
mkdir -p "$P/phase3d/home/.lpm"
(
  export HOME="$P/phase3d/home" CFFIXED_USER_HOME="$P/phase3d/home" LPM_DIR="$P/phase3d/home/.lpm"
  cd desktop/frontend
  npm run tauri build -- --bundles app
) && ditto "$CARGO_TARGET_DIR/release/bundle/macos/lpm.app" "$P/phase3d/lpm.app"
```

启动脚本继续使用隔离的 .phase0/phase2/home。切换版本前请退出旧版。

## 阶段 4 本机启动

从项目根目录构建，复用 3C 的增量编译目录，保留已复制出的 3C 和 3D 应用包。

```sh
source .phase0/env
export CARGO_TARGET_DIR="$P/phase3c/target"
mkdir -p "$P/phase4/home/.lpm"
(
  export HOME="$P/phase4/home" CFFIXED_USER_HOME="$P/phase4/home" LPM_DIR="$P/phase4/home/.lpm"
  cd desktop/frontend
  npm run tauri build -- --bundles app
) && ditto "$CARGO_TARGET_DIR/release/bundle/macos/lpm.app" "$P/phase4/lpm.app"
```

启动脚本继续使用隔离的 .phase0/phase2/home。切换版本前请退出旧版。

## 4E 本机日用版

在已准备好上述依赖的 Apple Silicon Mac 上，从仓库根目录运行 `./scripts/build-lpm-zh.command`。脚本按需复用本机工具链，设置两个构建开关 `LPM_ZH_PERSONAL=1` 和 `VITE_LPM_ZH_PERSONAL=1`，合并 `tauri.personal.conf.json`，编入上游版本 0.7.96 和 CLI 自身版本，最后执行本机临时签名及校验。更换上游版本时同步修改脚本与配置版本。输出位置见脚本最后一行。

构建前端与 CLI 时需保持同一构建配置。日用版安装后可直接双击，不依赖仓库或测试环境。不要将开发构建覆盖日用包。

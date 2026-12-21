# 上游同步

先确认工作区干净，执行 git fetch upstream --tags，核对 GitHub 正式发布与 git rev-parse 'v0.7.96^{commit}'（升级时替换标签）。标签冲突时停下核查，保留原引用。

main 只跟踪 upstream/main，使用 git merge --ff-only upstream/main。中文分支从正式标签起步，避免带入未发布提交。升级时从 zh-CN 建 codex/sync-版本，合并新标签，优先核对设置结构、模型识别和更新机制。比较前后文案清单并执行双语回归，审核后再合回 zh-CN。中文标签采用 v0.7.96-zh.1-rc.1 格式。未经授权不提交、推送或发布。

本机阶段 0 已获取 main 的非浅历史与 530 个标签。大包断线后采用 blob:none，旧版本缺少的文件对象由 upstream 按需下载。离线工作前先检出所需版本。v0.7.96 构建目录的 11,331 项内容与 Git 树逐项一致，含 3 个符号链接。

## 阶段 4 本地演练

比较 v0.7.96 与本地 upstream/main 快照 3a79ac4c。快照领先 3 个提交，变更 83 个文件。与本地工作区重叠的 TerminalView.tsx 使用 git merge-file -p 在临时文件中三方合并，无文本冲突。未抓取远程更新、未切换版本或合入上游代码。正式升级时仍需重新核对标签、构建并回归。

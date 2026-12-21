# lpm-zh

基于 gug007/lpm 的 macOS 桌面中文化项目，沿用上游 MIT 许可。阶段 4 已接入高级设置、应用菜单、帮助和错误恢复文案，之前已覆盖项目配置、服务、终端、Git、工作树、项目副本、自动化、看板、待办、归档、用量和快捷键的主要文案。运行脚本使用独立应用包和隔离测试目录。

日用版从 `~/Applications/lpm 中文版.app` 双击启动，默认简体中文。首次使用请添加项目，原版数据不会自动迁移。命令行使用 `~/.local/bin/lpm-zh`。详见[日用版说明](DISTRIBUTION.zh-CN.md)。

开发测试版在本机项目根目录运行 `./scripts/run-lpm-zh.command`，打开 Settings → General → Display language，选择简体中文。默认跟随系统。桌面版本和 CLI 独立编号。

- [构建与环境](BUILD.zh-CN.md) · [测试](TESTING.zh-CN.md) · [发行隔离](DISTRIBUTION.zh-CN.md)
- [路线图](ROADMAP.zh-CN.md) · [进度](TRANSLATION_STATUS.md) · [变更](CHANGELOG.zh-CN.md)
- [国际化设计](I18N.md) · [术语](GLOSSARY.zh-CN.md) · [上游同步](UPSTREAM_SYNC.md)

验证时从项目根目录执行构建说明。不要直接双击原版应用，它默认使用现有用户配置。

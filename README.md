# lpm 中文版

基于 [gug007/lpm v0.7.96](https://github.com/gug007/lpm/tree/v0.7.96) 的非官方 macOS 简体中文桌面版。可以在同一窗口管理本地开发服务、终端和 AI 编程助手。

## 汉化范围

覆盖项目配置、服务、终端、Git 工作树、自动化、看板、设置和应用菜单等常用界面。部分界面仍可能显示英文。终端输出、命令、模型标识和配置协议保持原样。

## 使用与构建

- 已安装日用版时，打开用户目录下的 `Applications/lpm 中文版.app`。首次使用请手动添加项目，原版数据不会自动迁移。
- 从源码构建请先阅读[构建说明](BUILD.zh-CN.md)，再按[独立发行说明](DISTRIBUTION.zh-CN.md)打包。仓库保存源码，不包含本机安装的应用或开发缓存。
- 开发测试请使用独立的 `HOME` 和 `LPM_DIR`，参见[测试说明](TESTING.zh-CN.md)。

## 维护

本仓库默认分支保存中文版本。升级前请查看[上游同步说明](UPSTREAM_SYNC.md)，在独立分支验证新版本。

[汉化进度](TRANSLATION_STATUS.md) · [中文开发说明](README.zh-CN.md) · [上游原始介绍](README.upstream.md)

## 许可

沿用上游 MIT 许可，保留原作者版权声明。详见 [LICENSE](LICENSE)。

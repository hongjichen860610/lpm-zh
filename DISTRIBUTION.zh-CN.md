# 安装与数据隔离

原版标识 cx.lpm.desktop。阶段 0 仅在构建目录启动，使用独立 HOME、LPM_DIR，避免注册全局 CLI 或导入原配置。相同 Bundle ID 可能共享系统偏好和 WebKit 缓存。

候选版拟使用独立名称、Bundle ID、配置根、套接字和 CLI 路径。首次启动使用空配置，迁移需用户选择并备份。保留上游版本提示，阻止下载替换中文包。并排验证两版启动与卸载。对外分发前单独准备 Developer ID 签名、公证、装订及 Gatekeeper 验证。

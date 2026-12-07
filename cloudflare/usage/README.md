# Nornia Tools 使用统计

VPS 不参与统计：站点仍由原站托管，Cloudflare Worker 只接管同域 `POST /api/usage`，写入 D1。
UUID 记手动刷新或成功复制；URL 编解码记成功复制；文本对比记本次打开中首次编辑后成功计算的双侧对比。
打开网页、自动初始化和空内容不计入。服务端只保存北京时间日期、工具名、随机浏览器 ID 、访问 IP 和计数；
IP 取自 Cloudflare 的 CF-Connecting-IP，不从客户端 JSON 接收。没有输入、输出或公开报表。随机 ID 30 天轮换，定时清除 30 天以前的记录。
在两台设备常用的每个浏览器各打开页脚「使用统计与隐私」并勾选「排除本浏览器的使用」。
重新安装、清除站点数据或切换浏览器后需要重设。计数不是人数；禁用存储或阻止上报会漏计，客户端事件也不是防作弊凭据。

部署顺序：先在 Cloudflare 创建 D1（仅统计用途），执行 schema.sql；复制并填写 wrangler.toml.example，
部署 Worker 并验证它只匹配指定路由；最后发布前端。通过 Cloudflare D1 控制台执行 report.sql 查看近 7 天。
回滚时先回滚前端，再移除 Worker 路由。现有流量不回填。

# “周日相约 · 2026”腾讯云大陆直连版

这个版本部署在你自己的腾讯云 CloudBase 环境中。朋友打开网页时不需要登录 ChatGPT、腾讯云或其他账号，也不需要 VPN。

## 你需要准备

1. 已实名认证的腾讯云账号。
2. 一个 CloudBase 云开发环境。
3. 电脑浏览器；首次部署建议在电脑完成。

请不要把腾讯云密码、SecretId 或 SecretKey发送给任何人，也不要粘贴到聊天窗口。

## 第一步：创建或选择 CloudBase 环境

1. 登录腾讯云控制台。
2. 搜索“云开发 CloudBase”。
3. 进入“环境”页面。
4. 如果已有环境，直接选择；如果没有，创建一个按量计费或个人用途环境。
5. 复制“环境 ID”。环境 ID 通常类似 `xiaolan-1g2h3j4k`，它不是密码，可以用于项目配置。

## 第二步：创建 PostgreSQL 数据表

1. 在该环境中打开“SQL 型数据库”→“SQL 编辑器”。
2. 新建查询，粘贴部署包中的 `database/schema.sql`。
3. 点击“运行”，确认显示“执行成功”。

网页不会直接访问数据库；所有操作都通过云函数完成。

## 第三步：部署云函数

推荐使用 CloudBase CLI：

1. 安装 Node.js 18 或更高版本。
2. 在终端运行 `npm install -g @cloudbase/cli`。
3. 运行 `tcb login`，按腾讯云页面提示扫码或确认登录。
4. 将 `cloudbaserc.example.json` 复制为 `cloudbaserc.json`，把其中的环境 ID 替换为你的环境 ID。
5. 在本项目根目录运行 `tcb fn deploy booking-api --env-id 你的环境ID`。

也可以在腾讯云控制台的“云函数”页面新建 Node.js 18 HTTP 函数，将 `functions/booking-api` 文件夹作为代码上传；入口为 `index.main`，函数名称为 `booking-api`。

在云函数配置中加入该 PostgreSQL 实例提供的连接环境变量：`PGHOST`、`PGPORT`、`PGDATABASE`、`PGUSER`、`PGPASSWORD`。这些属于私密连接信息，不要发送到聊天、群聊或写进前端文件。

## 第四步：配置 HTTP 访问地址

1. 在 CloudBase 中打开“HTTP 访问服务”或云函数“接入指引”。
2. 为 `booking-api` 配置公开 HTTPS 路由。
3. 复制完整访问地址，例如 `https://……/booking-api`。
4. 确认该地址后面访问 `/bookings` 时会进入同一个云函数。

## 第五步：写入项目配置

在项目根目录运行：

`node scripts/configure.cjs 你的环境ID 你的HTTPS函数地址`

这个命令只写入环境 ID 和公开接口网址，不会保存腾讯云密码或密钥。

## 第六步：上传预约页面

1. 在 CloudBase 控制台打开“静态网站托管”。
2. 选择“新建部署”或“上传文件夹”。
3. 上传整个 `hosting` 文件夹。
4. 部署完成后，复制腾讯云生成的临时 HTTPS 地址。
5. 用手机普通网络打开测试，再从微信聊天中点击一次测试。

如果使用 CLI，也可运行：

`tcb hosting deploy hosting --env-id 你的环境ID`

## 第七步：正式测试

建议按顺序完成：

1. 手机 A 预约一个空闲周日。
2. 手机 B 或另一浏览器刷新，确认能看到预约人姓名。
3. 用错误密码尝试取消，确认被拒绝。
4. 用正确密码更换日期。
5. 再用正确密码取消测试预约。
6. 确认日期重新显示“可预约”。

测试完成后再把腾讯云临时网址发给朋友。

## 重要提醒

- 私人密码无法找回，请提醒朋友自行保存。
- 默认临时域名适合这次小范围预约；若以后长期公开使用，建议购买域名并办理 ICP 备案。
- 如果网页显示“尚未连接腾讯云接口”，说明 `hosting/config.js` 还没有写入正确的 HTTP 函数地址。
- 腾讯云可能按实际用量计费，请在控制台设置费用预警。

腾讯云官方参考：[CloudBase CLI 使用指南](https://cloud.tencent.com/document/product/876/41539)、[云函数](https://cloud.tencent.com/document/product/876/46899)、[静态网站托管](https://docs.cloudbase.net/hosting/web-hosting)。

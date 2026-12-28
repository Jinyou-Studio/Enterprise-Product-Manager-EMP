# OpenProductDB 服务器部署说明（供公司 IT）

## 一、软件形态

OpenProductDB 是单个 Node.js 服务（`server.js`），无数据库依赖、无外部服务依赖。所有业务数据与账号保存在一个数据目录的 JSON 文件中，图片在 `uploads/` 子目录。

| 项目 | 默认值 |
|---|---|
| 服务端口 | `8080`（安装时可指定） |
| 程序目录 | `/opt/openproductdb` |
| 数据目录 | `/var/lib/openproductdb`（安装时可指定，可指向机房存储 / SAN / NAS 挂载目录） |
| 服务名 | `openproductdb.service`（systemd） |
| 备用发现端口 | UDP `41234`（局域网客户端自动发现，可禁用） |

## 二、快速安装（3 步）

1. 将部署包解压到任意目录，进入解压后的目录。
2. 执行一键安装（可指定端口与数据目录）：
   ```bash
   sudo bash install.sh 8080 /var/lib/openproductdb
   ```
   脚本会自动安装 Node.js 20（如未安装）、复制程序文件、配置 systemd 开机自启、启动服务，并按需放行防火墙端口。
3. 记录终端输出的**员工连接地址**与**一次性加入码**（15 分钟有效、用一次即废），发给老板管理员；老板在客户端向导里粘贴即可完成绑定。

## 三、常用运维

```bash
systemctl status openproductdb          # 查看状态
systemctl restart openproductdb         # 重启
journalctl -u openproductdb -f          # 实时日志
curl http://127.0.0.1:8080/api/health   # 健康检查
```

## 四、备份与恢复

数据目录整体复制即可完成备份，建议加入机房每日备份任务：

```bash
tar -czf opdb-backup-$(date +%F).tar.gz /var/lib/openproductdb
```

恢复时先停服务、解压回原数据目录、再启动服务。管理员也可在客户端「导出完整备份包」下载 `.zip`。

## 五、网络与安全

- **内网部署**：仅需放行服务端口（TCP 8080）与局域网自动发现（UDP 41234）；客户端会自动发现服务器，员工无需手填地址。
- **公网 / 云服务器**：强烈建议限制来源 IP（只允许公司出口 IP 访问），或按 `nginx.conf.example` 配置 Nginx 反向代理 + HTTPS 证书，并将服务只监听 `127.0.0.1`（在 systemd unit 中设 `Environment=HOST=127.0.0.1`）。
- **账号安全**：老板管理员账号唯一；只有老板能修改共享设置与数据目录；员工无法提权。账号文件带 HMAC 签名，外部篡改会触发 423 锁定。
- **忘记老板密码**：在服务器本机调用 `POST http://127.0.0.1:8080/api/host/reset-admin-password`（仅回环可用），或在共享主机窗口点「重置老板密码」；只改密码，不动商品数据与员工账号。

## 六、升级

解压新版部署包后重新执行 `install.sh`，程序文件会覆盖更新，数据目录不会被清空。

## 七、NAS / Docker 部署

群晖、威联通等支持 Docker 的 NAS 可直接导入 `docker-compose.yml`，数据目录默认映射到 `./data`，端口默认 `8080:8080`。
注意：NAS 容器方式与「把 NAS 当数据盘、程序跑在电脑上」是两种不同方案，前者无需常开电脑。

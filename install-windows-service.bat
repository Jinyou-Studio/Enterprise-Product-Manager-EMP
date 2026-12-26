@echo off
chcp 65001 >nul
setlocal

echo ============================================================
echo  OpenProductDB · 开源产品数据库管理系统（Windows 无头服务端安装器）
echo  适用场景：无人值守共享主机 / 撤掉显示器 / 每天通电开机自动运行
echo ============================================================
echo.

:: 检查管理员权限
net session >nul 2>&1
if %errorlevel% neq 0 (
  echo [提示] 请右键点击本文件，选择「以管理员身份运行」！
  pause
  exit /b 1
)

:: 检查 Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js LTS（https://nodejs.org）后再运行本脚本。
  pause
  exit /b 1
)

set "APP_DIR=%~dp0"
if "%APP_DIR:~-1%"=="\" set "APP_DIR=%APP_DIR:~0,-1%"
set "DEFAULT_DATA=%APP_DIR%\data"

set /p "DATA_DIR=请输入数据存储目录（直接回车使用默认 %DEFAULT_DATA%，例如 D:\OpenProductDBData）："
if "%DATA_DIR%"=="" set "DATA_DIR=%DEFAULT_DATA%"

if not exist "%DATA_DIR%" mkdir "%DATA_DIR%"
if not exist "%DATA_DIR%\backups" mkdir "%DATA_DIR%\backups"

:: 生成无头启动器
set "RUNNER=%APP_DIR%\run-headless-server.cmd"
(
  echo @echo off
  echo set "PORT=8080"
  echo set "DATA_DIR=%DATA_DIR%"
  echo set "BACKUP_DIR=%DATA_DIR%\backups"
  echo cd /d "%APP_DIR%"
  echo node "%APP_DIR%\server.js"
) > "%RUNNER%"

:: 注册为 Windows 开机系统级任务（无需登录桌面/无需显示器即可在开机时自动运行）
schtasks /Delete /TN "OpenProductDBServer" /F >nul 2>&1
schtasks /Create /TN "OpenProductDBServer" /SC ONSTART /RU SYSTEM /RL HIGHEST /TR "\"%RUNNER%\"" /F
if %errorlevel% neq 0 (
  echo [错误] 注册开机自启服务失败！
  pause
  exit /b 1
)

:: 放行 Windows 防火墙（8080 TCP 数据服务 + 41234 UDP 局域网自动发现）
netsh advfirewall firewall delete rule name="OpenProductDB-HTTP" >nul 2>&1
netsh advfirewall firewall delete rule name="OpenProductDB-UDP" >nul 2>&1
netsh advfirewall firewall add rule name="OpenProductDB-HTTP" dir=in action=allow protocol=TCP localport=8080 >nul
netsh advfirewall firewall add rule name="OpenProductDB-UDP" dir=in action=allow protocol=UDP localport=41234 >nul

:: 立即启动服务
schtasks /Run /TN "OpenProductDBServer" >nul

echo.
echo [完成] OpenProductDB 无头服务端已安装并启动！
echo  - 数据存储目录：%DATA_DIR%
echo  - 每日自动备份：%DATA_DIR%\backups
echo  - 开机自动启动：已注册 SYSTEM 级开机任务（撤掉显示器、不输开机密码也能自动服务）
echo  - 局域网自动发现：已放行 TCP 8080 与 UDP 41234 端口
echo.
echo [提醒] 撤掉显示器前，请在 Windows「电源选项」中将「睡眠」设为「从不」。
echo 如需卸载服务，运行：schtasks /Delete /TN "OpenProductDBServer" /F
echo.
pause

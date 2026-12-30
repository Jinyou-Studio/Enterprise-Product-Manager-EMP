@echo off
chcp 65001 >nul
setlocal

echo ============================================================
echo  EMP · Enterprise Product Manager 企业产品管理系统（Windows 无头服务端安装器）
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

set /p "DATA_DIR=请输入数据存储目录（直接回车使用默认 %DEFAULT_DATA%，例如 D:\EMPData）："
if "%DATA_DIR%"=="" set "DATA_DIR=%DEFAULT_DATA%"

if not exist "%DATA_DIR%" mkdir "%DATA_DIR%"
if not exist "%DATA_DIR%\backups" mkdir "%DATA_DIR%\backups"

:: 生成无头启动器
set "RUNNER=%APP_DIR%\run-headless-server.cmd"
(
  echo @echo off
  echo set "PORT=0"
  echo set "DATA_DIR=%DATA_DIR%"
  echo set "BACKUP_DIR=%DATA_DIR%\backups"
  echo cd /d "%APP_DIR%"
  echo set "EMP_ROLE=headless_host"
  echo node "%APP_DIR%\server.js"
) > "%RUNNER%"

:: 注册为 Windows 开机系统级任务（无需登录桌面/无需显示器即可在开机时自动运行）
schtasks /Delete /TN "EMPServer" /F >nul 2>&1
schtasks /Create /TN "EMPServer" /SC ONSTART /RU SYSTEM /RL HIGHEST /TR "\"%RUNNER%\"" /F
if %errorlevel% neq 0 (
  echo [错误] 注册开机自启服务失败！
  pause
  exit /b 1
)

:: 按程序放行防火墙（数据端口动态分配，不只按固定端口放行）；UDP 发现端口属于协议标识
netsh advfirewall firewall delete rule name="EMP-Program" >nul 2>&1
netsh advfirewall firewall delete rule name="EMP-Node" >nul 2>&1
netsh advfirewall firewall delete rule name="EMP-UDP" >nul 2>&1
:: 桌面统一安装包场景：按 EMP.exe 程序放行
if exist "%APP_DIR%\EMP.exe" netsh advfirewall firewall add rule name="EMP-Program" dir=in action=allow program="%APP_DIR%\EMP.exe" >nul
:: 服务端包/无头场景：按 node.exe 程序放行，动态端口不受固定端口限制
for /f "delims=" %%N in ('where node') do netsh advfirewall firewall add rule name="EMP-Node" dir=in action=allow program="%%N" >nul
netsh advfirewall firewall add rule name="EMP-UDP" dir=in action=allow protocol=UDP localport=41234 >nul

:: 立即启动服务
schtasks /Run /TN "EMPServer" >nul

echo.
echo [完成] EMP 无头服务端已安装并启动！
echo  - 数据存储目录：%DATA_DIR%
echo  - 每日自动备份：%DATA_DIR%\backups
echo  - 开机自动启动：已注册 SYSTEM 级开机任务（撤掉显示器、不输开机密码也能自动服务）
echo  - 防火墙：按程序放行 EMP.exe / node.exe，保留 UDP 41234 发现端口；数据端口为系统动态分配
echo.
echo [提醒] 撤掉显示器前，请在 Windows「电源选项」中将「睡眠」设为「从不」。
echo 如需卸载服务，运行：schtasks /Delete /TN "EMPServer" /F
echo.
pause

@echo off
chcp 65001 >nul
title EMP · Enterprise Product Manager 企业产品管理系统（局域网共享主机）
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js LTS：https://nodejs.org/
  pause
  exit /b 1
)
if "%PORT%"=="" set PORT=8080
echo 正在启动EMP（端口 %PORT%）...
node "%~dp0server.js"
pause

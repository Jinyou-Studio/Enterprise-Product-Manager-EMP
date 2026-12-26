@echo off
chcp 65001 >nul
setlocal
set "APP_DIR=%~dp0"
set "STARTUP_DIR=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
set "VBS_FILE=%STARTUP_DIR%\OpenProductDB.vbs"

if /I "%~1"=="uninstall" (
  if exist "%VBS_FILE%" del /f /q "%VBS_FILE%"
  echo 已卸载 Windows 开机自启动项。
  pause
  exit /b 0
)

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js LTS：https://nodejs.org/
  pause
  exit /b 1
)

> "%VBS_FILE%" echo Set WshShell = CreateObject("WScript.Shell")
>> "%VBS_FILE%" echo WshShell.CurrentDirectory = "%APP_DIR%"
>> "%VBS_FILE%" echo WshShell.Run "node """ ^& "%APP_DIR%server.js" ^& """", 0, False

echo 已安装 Windows 静默开机自启动（无黑框后台运行）：
echo   %VBS_FILE%
echo 正在立即启动后台服务...
wscript.exe "%VBS_FILE%"
echo 启动完成！如需卸载，请运行：install-autostart-win.bat uninstall
pause

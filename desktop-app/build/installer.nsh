!macro customInit
  ; Stop running OpenProductDB.exe and child processes before install/upgrade; ignore exit code
  nsExec::ExecToLog 'taskkill /T /F /IM OpenProductDB.exe'
  Pop $0
  Sleep 700
!macroend

!macro customUnInit
  ; Stop running OpenProductDB.exe and child processes before uninstall; never touch user data dir
  nsExec::ExecToLog 'taskkill /T /F /IM OpenProductDB.exe'
  Pop $0
  Sleep 500
!macroend

; Windows 上部分机器（装安全软件 / 虚拟机 / 无独立显卡）Chromium 沙箱初始化会失败，
; 进程在加载业务代码之前就以 0x80000003 闪退。快捷方式带上关闭沙箱与 GPU 沙箱的参数，
; 从双击那一刻起就生效，覆盖安装完成页的「运行」。
!macro customInstall
  ${if} ${FileExists} "$newDesktopLink"
    CreateShortCut "$newDesktopLink" "$appExe" "--no-sandbox --disable-gpu-sandbox" "$appExe" 0 "" "" "${APP_DESCRIPTION}"
    WinShell::SetLnkAUMI "$newDesktopLink" "${APP_ID}"
  ${endIf}
  ${if} ${FileExists} "$newStartMenuLink"
    CreateShortCut "$newStartMenuLink" "$appExe" "--no-sandbox --disable-gpu-sandbox" "$appExe" 0 "" "" "${APP_DESCRIPTION}"
    WinShell::SetLnkAUMI "$newStartMenuLink" "${APP_ID}"
  ${endIf}
!macroend

!macro customFinish
  ; Same installer can launch the unattended shared host service without login or business UI
  CreateShortCut "$SMPROGRAMS\OpenProductDB\OpenProductDB 共享主机.lnk" "$INSTDIR\OpenProductDB.exe" "--host-service --no-sandbox --disable-gpu-sandbox"
!macroend

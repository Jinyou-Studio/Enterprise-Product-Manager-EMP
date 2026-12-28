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

!macro customFinish
  ; Same installer can launch the unattended shared host service without login or business UI
  CreateShortCut "$SMPROGRAMS\OpenProductDB\OpenProductDB 共享主机.lnk" "$INSTDIR\OpenProductDB.exe" "--host-service"
!macroend

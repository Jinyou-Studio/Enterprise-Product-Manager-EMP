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

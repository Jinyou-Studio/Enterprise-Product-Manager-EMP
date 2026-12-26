!macro customInit
  ; 重装或升级前自动停止运行中的主程序及后台数据服务，避免文件占用报错
  nsExec::ExecToLog 'taskkill /F /IM "OpenProductDB.exe" /T'
  Sleep 700
!macroend

!macro customInit
  ; 重装或升级前自动停止运行中的主程序及内置后台服务，避免文件占用报错
  nsExec::ExecToLog 'taskkill /F /IM "OpenProductDB.exe" /T'
  Sleep 700
!macroend

!macro customUnInit
  ; 卸载前停止运行中的主程序及内置后台服务；严禁删除用户文档下的 OpenProductDB Data 数据目录
  nsExec::ExecToLog 'taskkill /F /IM "OpenProductDB.exe" /T'
  Sleep 500
!macroend

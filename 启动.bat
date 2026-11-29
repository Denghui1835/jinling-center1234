@echo off
chcp 65001 >nul
cd /d "%~dp0"
set PORT=8765

echo ============================================
echo   金陵中心 . 数字沙盘   本地预览
echo   地址: http://127.0.0.1:%PORT%/
echo   关闭这个窗口即停止服务
echo ============================================

start "" "http://127.0.0.1:%PORT%/"

set PY="C:\Users\lenovo\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe"
if not exist %PY% (
  where py >nul 2>nul && set PY=py -3
)
if not exist %PY% (
  where python >nul 2>nul && set PY=python
)

%PY% serve.py %PORT%
pause

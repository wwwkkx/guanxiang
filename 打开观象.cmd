@echo off
setlocal
set "NODE_EXE="
where node >nul 2>nul
if not errorlevel 1 set "NODE_EXE=node"
if not defined NODE_EXE (
  echo [错误] 未找到 Node.js 22.5 或更高版本。
  echo 请访问 https://nodejs.org/zh-cn/download 安装后再试。
  pause
  exit /b 1
)
curl.exe --silent --fail "http://127.0.0.1:8787/api/health" >nul 2>nul
if not errorlevel 1 goto open_pages
start "观象命理后台 - 关闭此窗口即可停止" /D "%~dp0server" "%NODE_EXE%" src/server.mjs
timeout /t 2 /nobreak >nul
:open_pages
start "" "http://127.0.0.1:8787/"
start "" "http://127.0.0.1:8787/admin"

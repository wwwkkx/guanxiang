@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0停止后台.ps1"
timeout /t 2 >nul


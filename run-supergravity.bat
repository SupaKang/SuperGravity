@echo off
title Launching SuperGravity Browser & App Launcher...
set VSCODE_SKIP_NODE_VERSION_CHECK=1
set ELECTRON_ENABLE_LOGGING=true
echo ========================================================
echo   Starting SuperGravity Standalone Browser & IDE Platform
echo ========================================================
cd /d "%~dp0\code-oss"
call .\scripts\code.bat %*

@echo off
cd /d "%~dp0"
set "NODE=%LOCALAPPDATA%\Programs\cursor\resources\app\resources\helpers\node.exe"
if exist "%NODE%" (
  start "" "http://127.0.0.1:5173"
  "%NODE%" serve.mjs
) else (
  echo Node was not found. Open index.html in your browser.
  start "" "%~dp0index.html"
  pause
)

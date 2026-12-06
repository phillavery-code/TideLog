@echo off
setlocal
cd /d "%~dp0"
echo =====================================
echo TideLog - Windows build
 echo =====================================
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed or is not on PATH.
  echo Install Node.js 22.12 or later from https://nodejs.org/en/download
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Reinstall Node.js and reopen this window.
  pause
  exit /b 1
)
echo Installing project dependencies...
npm install
if errorlevel 1 goto failed
echo Building TideLog...
npm run build
if errorlevel 1 goto failed
echo.
echo BUILD SUCCEEDED. Your app files are in the dist folder.
echo Follow INSTALLATION-WINDOWS-IPHONE.md to test and publish them.
pause
exit /b 0
:failed
echo.
echo BUILD FAILED. Read the error above, then follow the troubleshooting section in INSTALLATION-WINDOWS-IPHONE.md.
pause
exit /b 1

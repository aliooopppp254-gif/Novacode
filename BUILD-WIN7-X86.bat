@echo off
title NovaCode - Windows 7 x86 Builder
echo ==========================================
echo        NovaCode Windows 7 32-bit
echo ==========================================
echo.
echo This script downloads build dependencies.
echo Internet is needed for this build step only.
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js is not installed.
  echo Install a compatible Node.js version, then run this file again.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: npm was not found.
  pause
  exit /b 1
)
echo [1/2] Installing project dependencies...
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo.
  echo Dependency installation failed. Check internet and Node/npm version.
  pause
  exit /b 1
)
echo.
echo [2/2] Building Windows 32-bit installer...
call npm run dist
if errorlevel 1 (
  echo.
  echo Build failed. Copy the error shown above for troubleshooting.
  pause
  exit /b 1
)
echo.
echo SUCCESS. Look inside the release folder for NovaCode-Win7-x86-1.2.0.exe
pause

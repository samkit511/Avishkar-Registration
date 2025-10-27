@echo off
title AVISHKAR Registration System

echo =====================================================
echo  AVISHKAR Student Registration System
echo =====================================================
echo.
echo Starting backend and frontend servers...
echo.

echo Starting Backend Server (Port 3001)...
echo.
start "AVISHKAR Backend" cmd /k "cd /d %~dp0backend && npm run dev"

timeout /t 3

echo Starting Frontend Server (Port 5173)...
echo.
start "AVISHKAR Frontend" cmd /k "cd /d %~dp0 && npm run dev"

echo.
echo =====================================================
echo  🎉 Servers Starting!
echo =====================================================
echo.
echo Backend API: http://localhost:3001/api
echo Frontend App: http://localhost:5173
echo.
echo Both servers are starting in separate windows.
echo Close those windows to stop the servers.
echo.
pause
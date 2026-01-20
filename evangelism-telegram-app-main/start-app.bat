@echo off
echo ========================================
echo STARTING EVANGELISM APP
echo ========================================
echo.

cd /d "%~dp0"

echo Starting Backend Server...
start "Backend Server" cmd /k "node server.js"
timeout /t 3 /nobreak >nul

echo Starting Frontend...
start "Frontend Dev Server" cmd /k "npm run dev"

echo.
echo ========================================
echo BOTH SERVERS STARTED!
echo ========================================
echo.
echo Backend: http://localhost:3001
echo Frontend: http://localhost:5173
echo.
echo Open http://localhost:5173 in your browser
echo.
echo To stop servers, close both terminal windows
echo ========================================
pause

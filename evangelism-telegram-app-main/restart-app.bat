@echo off
echo Stopping any existing Node.js processes...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo Starting servers...
cd /d "%~dp0"

start "Backend Server" cmd /k "node server.js"
timeout /t 3 /nobreak >nul

start "Frontend Dev Server" cmd /k "npm run dev"

echo.
echo Servers started!
echo Open http://localhost:5173 in your browser
pause

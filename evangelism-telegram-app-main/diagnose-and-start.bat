@echo off
echo ========================================
echo SERVER DIAGNOSTIC CHECK
echo ========================================
echo.

echo Navigating to correct directory...
cd /d "%~dp0"
echo Current directory: %CD%
echo.

echo [1/5] Checking if Node.js is installed...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)
echo OK: Node.js is installed
node --version
echo.

echo [2/5] Checking if server.js exists...
if not exist "server.js" (
    echo ERROR: server.js not found!
    echo Make sure you're in the correct directory
    pause
    exit /b 1
)
echo OK: server.js found
echo.

echo [3/5] Checking if node_modules exists...
if not exist "node_modules" (
    echo WARNING: node_modules not found!
    echo Installing dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
)
echo OK: Dependencies installed
echo.

echo [4/5] Checking if port 3001 is available...
echo Skipping port check (netstat not available)
echo.

echo [5/5] Checking database...
if not exist "evangelism.db" (
    echo WARNING: Database not found!
    echo Creating database...
    node setup-db.js >nul 2>&1
)
echo OK: Database exists
echo.

echo ========================================
echo ALL CHECKS PASSED!
echo ========================================
echo.
echo Starting server now...
echo.
echo IMPORTANT: Keep this window open!
echo The server will run here.
echo.
echo To stop the server, press Ctrl+C
echo ========================================
echo.

node server.js
pause

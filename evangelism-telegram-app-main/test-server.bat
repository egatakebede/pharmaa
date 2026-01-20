@echo off
echo Testing server connection...
echo.

curl -s http://localhost:3001/auth/login -X POST -H "Content-Type: application/json" -d "{\"email\":\"test\",\"password\":\"test\"}" >nul 2>&1

if %errorlevel% equ 0 (
    echo SUCCESS: Server is running and responding!
    echo You can now use the app.
) else (
    echo FAILED: Server is not responding!
    echo.
    echo Possible causes:
    echo 1. Server is not running - Run diagnose-and-start.bat
    echo 2. Port 3001 is blocked by firewall
    echo 3. Server crashed - Check for errors
    echo.
    echo Try running: diagnose-and-start.bat
)

echo.
pause

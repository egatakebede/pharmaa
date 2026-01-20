@echo off
echo ========================================
echo EMAIL SETUP FOR OTP
echo ========================================
echo.
echo Your email is already set to: egatakebede7@gmail.com
echo.
echo You need a Gmail App Password to send OTP emails.
echo.
echo STEP 1: Get App Password
echo   1. Open this link in your browser:
echo      https://myaccount.google.com/apppasswords
echo   2. Sign in with egatakebede7@gmail.com
echo   3. Click "Generate" for Mail app
echo   4. Copy the 16-character password
echo.
echo STEP 2: Enter it below
echo.
set /p APP_PASSWORD="Paste your Gmail App Password here (remove spaces): "

if "%APP_PASSWORD%"=="" (
    echo ERROR: No password entered!
    pause
    exit /b 1
)

echo.
echo Updating .env file...
cd /d "%~dp0"

powershell -Command "(Get-Content .env) -replace 'EMAIL_PASS=.*', 'EMAIL_PASS=%APP_PASSWORD%' | Set-Content .env"

echo.
echo ========================================
echo SETUP COMPLETE!
echo ========================================
echo.
echo Email: egatakebede7@gmail.com
echo Password: Configured
echo.
echo Now run: restart-app.bat
echo.
pause

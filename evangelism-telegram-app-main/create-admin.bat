@echo off
echo Creating admin account...
cd /d "%~dp0"
node create-admin.js
echo.
echo ========================================
echo ADMIN LOGIN CREDENTIALS
echo ========================================
echo Email: egatakebede7@gmail.com
echo Password: admin123
echo ========================================
echo.
pause

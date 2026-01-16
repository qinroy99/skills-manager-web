@echo off
echo ========================================
echo   Skills Manager Web - Launcher
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [Error] Python not detected, opening with default browser...
    echo.
    echo Opening with default browser...
    start index.html
    goto :end
)

echo [Info] Python environment detected
echo [Info] Starting local server...
echo.
echo Visit: http://localhost:8000
echo Press Ctrl+C to stop server
echo.
python -m http.server 8000

:end
pause

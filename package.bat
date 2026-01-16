@echo off
echo ========================================
echo   Skills Manager Web - Packager
echo ========================================
echo.

REM Set version number
set VERSION=1.0.0
set PACKAGE_NAME=SkillsManager-Web-v%VERSION%

echo [1] Cleaning old files...
if exist "dist" (
    rmdir /s /q "dist"
    echo     Cleaned dist folder
)

REM Create dist directory
mkdir "dist"
mkdir "dist\%PACKAGE_NAME%"
echo [2] Creating package directory...
echo     Created dist\%PACKAGE_NAME%

REM Copy files
echo.
echo [3] Copying files...
copy /Y "index.html" "dist\%PACKAGE_NAME%\" >nul
echo     index.html
copy /Y "app.js" "dist\%PACKAGE_NAME%\" >nul
echo     app.js
copy /Y "styles.css" "dist\%PACKAGE_NAME%\" >nul
echo     styles.css
copy /Y "start.bat" "dist\%PACKAGE_NAME%\" >nul
echo     start.bat
copy /Y "start.sh" "dist\%PACKAGE_NAME%\" >nul
echo     start.sh
copy /Y "README.md" "dist\%PACKAGE_NAME%\" >nul
echo     README.md
copy /Y "quick-start.md" "dist\%PACKAGE_NAME%\" >nul
echo     quick-start.md
copy /Y "version-notes.md" "dist\%PACKAGE_NAME%\" >nul
echo     version-notes.md
copy /Y "test-examples.md" "dist\%PACKAGE_NAME%\" >nul
echo     test-examples.md
copy /Y "version-comparison.md" "dist\%PACKAGE_NAME%\" >nul
echo     version-comparison.md
copy /Y "project-summary.md" "dist\%PACKAGE_NAME%\" >nul
echo     project-summary.md
copy /Y "package-complete.md" "dist\%PACKAGE_NAME%\" >nul
echo     package-complete.md

REM Create usage instructions
echo.
echo [4] Creating usage instructions...
(
echo Skills Manager Web - Portable Package
echo ================================
echo.
echo Usage:
echo 1. Windows users: Double-click index.html or start.bat
echo 2. Mac/Linux users: Double-click index.html or run ./start.sh
echo 3. Recommended browsers: Chrome, Edge, or Firefox
echo.
echo Version: %VERSION%
echo Release Date: 2026-01-16
echo.
echo For more information, see README.md
) > "dist\%PACKAGE_NAME%\USAGE.txt"
echo     USAGE.txt

REM Calculate file size
echo.
echo [5] Calculating file size...
for /f "tokens=3" %%a in ('dir "dist\%PACKAGE_NAME%" /s ^| find "File(s)"') do set SIZE=%%a
echo     Total size: %SIZE% bytes

REM Create zip archive (if PowerShell is available)
echo.
echo [6] Creating zip archive...
powershell -Command "Compress-Archive -Path 'dist\%PACKAGE_NAME%' -DestinationPath 'dist\%PACKAGE_NAME%.zip' -Force" 2>nul
if %errorlevel% equ 0 (
    echo     Created zip: dist\%PACKAGE_NAME%.zip
) else (
    echo     Warning: Failed to create zip, please compress manually
)

echo.
echo ========================================
echo   Packaging Complete!
echo ========================================
echo.
echo Package location: dist\%PACKAGE_NAME%\
echo Zip location: dist\%PACKAGE_NAME%.zip
echo.
echo Distribution instructions:
echo 1. Share %PACKAGE_NAME%.zip with users
echo 2. Users extract and double-click index.html
echo 3. No installation or dependencies required
echo.
pause

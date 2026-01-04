@echo off
REM ============================================
REM COMPREHENSIVE CLEAN & REBUILD SCRIPT
REM ============================================

echo.
echo ==========================================
echo COMPREHENSIVE CLEAN FOR OPENSTREETMAP
echo ==========================================
echo.

REM Step 1: Kill all processes
echo [1/7] Stopping all processes...
taskkill /F /IM node.exe 2>NUL
taskkill /F /IM java.exe 2>NUL
taskkill /F /IM gradlew.bat 2>NUL
timeout /t 3 /nobreak >NUL
echo Done.

REM Step 2: Clean Android build with gradlew
echo.
echo [2/7] Cleaning Android build (this may take a minute)...
cd android
call gradlew.bat clean
if errorlevel 1 (
    echo Gradle clean failed, continuing anyway...
)
cd ..
echo Done.

REM Step 3: Remove ALL build folders and caches
echo.
echo [3/7] Removing build folders and caches...
if exist android\.gradle (
    echo Removing android\.gradle...
    rmdir /s /q android\.gradle
)
if exist android\app\build (
    echo Removing android\app\build...
    rmdir /s /q android\app\build
)
if exist android\build (
    echo Removing android\build...
    rmdir /s /q android\build
)
if exist android\app\.externalNativeBuild (
    echo Removing android\app\.externalNativeBuild...
    rmdir /s /q android\app\.externalNativeBuild
)
if exist android\.idea (
    echo Removing android\.idea...
    rmdir /s /q android\.idea
)
echo Done.

REM Step 4: Remove Metro bundler cache
echo.
echo [4/7] Removing Metro bundler cache...
if exist node_modules\.cache (
    rmdir /s /q node_modules\.cache
)
if exist .expo (
    rmdir /s /q .expo
)
echo Done.

REM Step 5: Remove React Native cache
echo.
echo [5/7] Removing React Native cache...
if exist %TMP%\react-* (
    del /q %TMP%\react-*
)
if exist %TMP%\haste-* (
    del /q %TMP%\haste-*
)
if exist %TEMP%\metro-* (
    del /q %TEMP%\metro-*
)
echo Done.

REM Step 6: Remove APK files
echo.
echo [6/7] Removing APK files...
if exist android\app\build\outputs\apk\*.apk (
    del /q android\app\build\outputs\apk\*.apk
)
echo Done.

REM Step 7: Ask for reinstall
echo.
echo [7/7] Do you want to reinstall node_modules? (RECOMMENDED)
echo This will ensure all dependencies are fresh.
set /p REINSTALL=
if /i "%REINSTALL%"=="Y" (
    echo.
    echo Reinstalling node_modules...
    if exist node_modules (
        echo Removing node_modules...
        rmdir /s /q node_modules
    )
    if exist package-lock.json (
        del package-lock.json
    )
    echo Installing dependencies...
    call npm install
)

echo.
echo ==========================================
echo CLEANING COMPLETED SUCCESSFULLY!
echo ==========================================
echo.
echo IMPORTANT: Next steps:
echo   1. Close ALL terminal windows
echo   2. Open a NEW terminal
echo   3. Run: npx react-native run-android
echo.
echo The first build will take 5-10 minutes. This is NORMAL.
echo.
pause

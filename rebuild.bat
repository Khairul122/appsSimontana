@echo off
REM ============================================
REM REBUILD WITH LEAFLET + OPENSTREETMAP
REM ============================================

echo.
echo ==========================================
echo REBUILDING WITH LEAFLET + OPENSTREETMAP
echo ==========================================
echo.

REM Step 1: Kill processes
echo [1/3] Stopping processes...
taskkill /F /IM node.exe 2>NUL
taskkill /F /IM java.exe 2>NUL
timeout /t 2 /nobreak >NUL
echo Done.

REM Step 2: Clean build
echo.
echo [2/3] Cleaning build...
cd android
call gradlew.bat clean
cd ..
echo Done.

REM Step 3: Rebuild
echo.
echo [3/3] Rebuilding application...
echo.
echo Running: npx react-native run-android
echo.
echo ==========================================
echo NOTE: First build may take 5-10 minutes
echo ==========================================
echo.

npx react-native run-android

echo.
echo ==========================================
echo BUILD COMPLETED!
echo ==========================================
echo.
pause

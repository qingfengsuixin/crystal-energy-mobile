@echo off
chcp 65001 >nul
echo ========================================
echo Crystal Energy Mobile 环境检查
echo ========================================
echo.

echo [检查 Node.js]
where node >nul 2>&1
if %errorlevel% equ 0 (
    for /f "tokens=*" %%i in ('node --version') do echo   √ Node.js: %%i
) else (
    echo   × Node.js 未安装
)
echo.

echo [检查 Java]
where java >nul 2>&1
if %errorlevel% equ 0 (
    java -version 2>&1 | findstr /i "version"
) else (
    echo   × Java 未安装
)
echo.

echo [检查 ANDROID_HOME]
if defined ANDROID_HOME (
    echo   √ ANDROID_HOME: %ANDROID_HOME%
) else (
    echo   × ANDROID_HOME 未设置
)
echo.

echo [检查 ADB]
where adb >nul 2>&1
if %errorlevel% equ 0 (
    for /f "tokens=*" %%i in ('adb version 2^>^&1 ^| findstr /i "version"') do echo   √ ADB: %%i
) else (
    echo   × ADB 未找到 (需要设置 PATH)
)
echo.

echo [检查 Android 模拟器]
where emulator >nul 2>&1
if %errorlevel% equ 0 (
    echo   √ Emulator 已安装
    echo   可用模拟器:
    emulator -list-avds 2>nul
) else (
    echo   × Emulator 未找到
)
echo.

echo ========================================
echo 检查完成
echo ========================================
pause

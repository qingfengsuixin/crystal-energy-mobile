@echo off
chcp 65001 >nul
echo ========================================
echo Crystal Energy Mobile 启动脚本
echo ========================================
echo.

cd /d "%~dp0.."

echo [1/3] 检查环境...
where adb >nul 2>&1
if %errorlevel% neq 0 (
    echo × ADB 未找到，请先配置 Android 环境
    echo   运行 scripts\check-env.bat 检查环境
    pause
    exit /b 1
)

echo [2/3] 检查设备连接...
adb devices | findstr /r "device$" >nul
if %errorlevel% neq 0 (
    echo × 未检测到 Android 设备或模拟器
    echo   请先启动 Android 模拟器或连接真机
    echo.
    echo   启动模拟器: 打开 Android Studio ^> Tools ^> Device Manager
    pause
    exit /b 1
)

echo √ 设备已连接
echo.

echo [3/3] 启动应用...
echo.
echo 正在启动 Metro bundler 和 Android 应用...
echo 首次构建可能需要几分钟，请耐心等待...
echo.

start cmd /k "npm start"
timeout /t 5 /nobreak >nul
npx react-native run-android

pause

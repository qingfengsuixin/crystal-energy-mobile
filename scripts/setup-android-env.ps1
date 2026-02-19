# Crystal Energy Mobile - Android 开发环境配置脚本
# 以管理员身份运行此脚本

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Crystal Energy Mobile 环境配置脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 检查是否以管理员身份运行
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "警告: 请以管理员身份运行此脚本以设置环境变量" -ForegroundColor Yellow
    Write-Host "右键点击 PowerShell -> 以管理员身份运行" -ForegroundColor Yellow
    Write-Host ""
}

# 定义路径
$androidSdkPath = "C:\Users\$env:USERNAME\AppData\Local\Android\Sdk"
$jdkPath = "C:\Program Files\Eclipse Adoptium\jdk-17.0.9.9-hotspot"

Write-Host "步骤 1: 检查 Android SDK..." -ForegroundColor Green
if (Test-Path $androidSdkPath) {
    Write-Host "  ✓ Android SDK 已安装: $androidSdkPath" -ForegroundColor Green
} else {
    Write-Host "  ✗ Android SDK 未找到" -ForegroundColor Red
    Write-Host "  请先安装 Android Studio: https://developer.android.com/studio" -ForegroundColor Yellow
    Write-Host ""
}

Write-Host ""
Write-Host "步骤 2: 检查 Java 版本..." -ForegroundColor Green
try {
    $javaVersion = java -version 2>&1 | Select-String "version"
    Write-Host "  当前 Java 版本: $javaVersion" -ForegroundColor Yellow
    
    if ($javaVersion -match "1\.8|11\.|17\.|21\.") {
        if ($javaVersion -match "17\.|21\.") {
            Write-Host "  ✓ Java 版本符合要求" -ForegroundColor Green
        } else {
            Write-Host "  ⚠ 建议升级到 JDK 17" -ForegroundColor Yellow
        }
    }
} catch {
    Write-Host "  ✗ Java 未安装" -ForegroundColor Red
}

Write-Host ""
Write-Host "步骤 3: 设置环境变量..." -ForegroundColor Green

# 设置 ANDROID_HOME
if ($isAdmin) {
    Write-Host "  设置 ANDROID_HOME..." -ForegroundColor Cyan
    [Environment]::SetEnvironmentVariable("ANDROID_HOME", $androidSdkPath, "User")
    Write-Host "  ✓ ANDROID_HOME = $androidSdkPath" -ForegroundColor Green
    
    # 更新 PATH
    $currentPath = [Environment]::GetEnvironmentVariable("Path", "User")
    $platformTools = "$androidSdkPath\platform-tools"
    $emulator = "$androidSdkPath\emulator"
    $cmdlineTools = "$androidSdkPath\cmdline-tools\latest\bin"
    
    $pathsToAdd = @($platformTools, $emulator, $cmdlineTools)
    $newPaths = @()
    
    foreach ($p in $pathsToAdd) {
        if ($currentPath -notlike "*$p*") {
            $newPaths += $p
        }
    }
    
    if ($newPaths.Count -gt 0) {
        $newPath = $currentPath + ";" + ($newPaths -join ";")
        [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
        Write-Host "  ✓ PATH 已更新，添加了 Android 工具路径" -ForegroundColor Green
    } else {
        Write-Host "  ✓ PATH 已包含 Android 工具路径" -ForegroundColor Green
    }
} else {
    Write-Host "  跳过环境变量设置 (需要管理员权限)" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  手动设置命令:" -ForegroundColor Cyan
    Write-Host "  [Environment]::SetEnvironmentVariable('ANDROID_HOME', '$androidSdkPath', 'User')" -ForegroundColor White
}

Write-Host ""
Write-Host "步骤 4: 检查 Node.js..." -ForegroundColor Green
try {
    $nodeVersion = node --version
    Write-Host "  ✓ Node.js 版本: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Node.js 未安装" -ForegroundColor Red
    Write-Host "  请安装 Node.js: https://nodejs.org/" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "配置完成！" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "下一步操作:" -ForegroundColor Yellow
Write-Host "1. 重启终端使环境变量生效" -ForegroundColor White
Write-Host "2. 打开 Android Studio 创建模拟器" -ForegroundColor White
Write-Host "3. 运行: cd crystal-energy-mobile && npx react-native run-android" -ForegroundColor White
Write-Host ""

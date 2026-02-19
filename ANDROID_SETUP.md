# Android 开发环境配置指南

本文档详细说明如何配置 Android 开发环境以运行 Crystal Energy Mobile 应用。

## 目录

1. [系统要求](#系统要求)
2. [安装 Android Studio](#安装-android-studio)
3. [配置 Android SDK](#配置-android-sdk)
4. [升级 Java 版本](#升级-java-版本)
5. [设置环境变量](#设置环境变量)
6. [创建 Android 模拟器](#创建-android-模拟器)
7. [运行应用](#运行应用)
8. [常见问题](#常见问题)

---

## 系统要求

- Windows 10/11 (64位)
- 至少 8GB RAM (推荐 16GB)
- 至少 20GB 可用磁盘空间
- Node.js >= 18.x
- JDK 17

---

## 安装 Android Studio

### 步骤 1: 下载 Android Studio

访问官网下载最新版本：
https://developer.android.com/studio

### 步骤 2: 安装

1. 运行下载的安装程序
2. 选择 **Standard** 安装类型
3. 确保勾选以下组件：
   - ✅ Android SDK
   - ✅ Android SDK Platform
   - ✅ Android Virtual Device
   - ✅ Performance (Intel HAXM 或 Hyper-V)

### 步骤 3: 首次启动配置

1. 启动 Android Studio
2. 选择 **Do not import settings**
3. 完成 Setup Wizard，下载必要组件

---

## 配置 Android SDK

### 打开 SDK Manager

1. 启动 Android Studio
2. 点击 **More Actions** (或 Configure) → **SDK Manager**

### SDK Platforms 配置

在 **SDK Platforms** 标签页，勾选：
- ✅ Android 13.0 (Tiramisu) - API Level 33
- ✅ Android 14.0 (UpsideDownCake) - API Level 34 (可选)

展开 Android 13.0，确保勾选：
- ✅ Android SDK Platform 33
- ✅ Sources for Android 33
- ✅ Google APIs Intel x86_64 Atom System Image (或 ARM 版本)

### SDK Tools 配置

在 **SDK Tools** 标签页，勾选：
- ✅ Android SDK Build-Tools 34
- ✅ Android SDK Command-line Tools (latest)
- ✅ Android Emulator
- ✅ Android SDK Platform-Tools
- ✅ Intel x86 Emulator Accelerator (HAXM) - 如果使用 Intel CPU

点击 **Apply** 下载安装。

---

## 升级 Java 版本

React Native 0.76 需要 JDK 17。

### 下载 JDK 17

推荐使用 Eclipse Temurin (Adoptium)：
https://adoptium.net/temurin/releases/?version=17

选择：
- Operating System: Windows
- Architecture: x64
- Package Type: JDK
- 下载 `.msi` 安装包

### 安装

1. 运行下载的 `.msi` 安装程序
2. 安装时勾选 **Set JAVA_HOME variable**
3. 完成安装

### 验证安装

```powershell
java -version
# 应显示: openjdk version "17.x.x"
```

---

## 设置环境变量

### 方法 1: 使用配置脚本 (推荐)

以管理员身份运行 PowerShell，执行：

```powershell
cd crystal-energy-mobile
.\scripts\setup-android-env.ps1
```

### 方法 2: 手动设置

#### 设置 ANDROID_HOME

1. 按 `Win + R`，输入 `sysdm.cpl`，回车
2. 点击 **高级** → **环境变量**
3. 在 **用户变量** 中点击 **新建**：
   - 变量名: `ANDROID_HOME`
   - 变量值: `C:\Users\<你的用户名>\AppData\Local\Android\Sdk`

#### 更新 PATH

在 **用户变量** 中找到 `Path`，点击 **编辑**，添加以下路径：

```
%ANDROID_HOME%\platform-tools
%ANDROID_HOME%\emulator
%ANDROID_HOME%\cmdline-tools\latest\bin
```

#### 设置 JAVA_HOME

如果安装时未自动设置：
- 变量名: `JAVA_HOME`
- 变量值: `C:\Program Files\Eclipse Adoptium\jdk-17.0.x.x-hotspot`

### 验证环境变量

重启终端后运行：

```cmd
echo %ANDROID_HOME%
echo %JAVA_HOME%
adb version
emulator -list-avds
```

或运行检查脚本：

```cmd
scripts\check-env.bat
```

---

## 创建 Android 模拟器

### 步骤 1: 打开 Device Manager

1. 启动 Android Studio
2. 点击 **Tools** → **Device Manager**
3. 或点击工具栏的手机图标

### 步骤 2: 创建虚拟设备

1. 点击 **Create Device**
2. 选择设备类型：
   - Category: Phone
   - 推荐: **Pixel 6** 或 **Pixel 7**
3. 点击 **Next**

### 步骤 3: 选择系统镜像

1. 选择 **Tiramisu** (API 33) 或 **UpsideDownCake** (API 34)
2. 如果未下载，点击 **Download** 下载镜像
3. 点击 **Next**

### 步骤 4: 配置 AVD

1. AVD Name: 可自定义，如 `Pixel_6_API_33`
2. 其他保持默认
3. 点击 **Finish**

### 步骤 5: 启动模拟器

在 Device Manager 中，点击设备旁边的 ▶️ 按钮启动模拟器。

---

## 运行应用

### 确保模拟器已启动

检查已连接的设备：

```bash
adb devices
# 应显示类似: emulator-5554   device
```

### 启动应用

```bash
cd crystal-energy-mobile

# 安装依赖 (如果还没有)
npm install

# 启动 Metro bundler
npm start

# 在新终端窗口运行 Android 应用
npx react-native run-android
```

### 首次构建

首次构建可能需要 5-15 分钟，取决于网络速度和电脑性能。

---

## 常见问题

### Q: "SDK location not found"

**解决方案**: 创建 `android/local.properties` 文件：

```properties
sdk.dir=C:\\Users\\<用户名>\\AppData\\Local\\Android\\Sdk
```

### Q: "adb 不是内部或外部命令"

**解决方案**: 
1. 确认 ANDROID_HOME 环境变量已设置
2. 确认 PATH 包含 `%ANDROID_HOME%\platform-tools`
3. 重启终端

### Q: "No emulators found"

**解决方案**:
1. 打开 Android Studio → Device Manager
2. 创建新的虚拟设备
3. 启动模拟器后再运行应用

### Q: "INSTALL_FAILED_INSUFFICIENT_STORAGE"

**解决方案**:
1. 在模拟器中清理存储空间
2. 或在 AVD 配置中增加内部存储大小

### Q: Gradle 下载缓慢

**解决方案**: 配置 Gradle 镜像，编辑 `android/gradle.properties`：

```properties
systemProp.http.proxyHost=mirrors.cloud.tencent.com
systemProp.https.proxyHost=mirrors.cloud.tencent.com
```

### Q: Metro bundler 端口被占用

**解决方案**:

```bash
# 查找占用 8081 端口的进程
netstat -ano | findstr :8081

# 终止进程
taskkill /PID <进程ID> /F

# 或使用其他端口
npx react-native start --port 8082
```

---

## 快速检查清单

运行应用前，确保：

- [ ] Android Studio 已安装
- [ ] Android SDK 33 已安装
- [ ] JDK 17 已安装
- [ ] ANDROID_HOME 环境变量已设置
- [ ] PATH 包含 platform-tools 和 emulator
- [ ] 至少创建了一个 Android 模拟器
- [ ] 模拟器已启动或真机已连接
- [ ] `adb devices` 显示已连接设备

---

## 联系支持

如果遇到其他问题，请参考：
- React Native 官方文档: https://reactnative.dev/docs/environment-setup
- Android Studio 文档: https://developer.android.com/studio/intro

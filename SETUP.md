# 开发环境设置指南

## Windows 环境配置

### 1. 安装 Node.js

1. 访问 https://nodejs.org/
2. 下载并安装 LTS 版本（v18 或更高）
3. 验证安装：
```bash
node --version
npm --version
```

### 2. 安装 Java Development Kit (JDK)

1. 下载 JDK 17 或更高版本
2. 推荐使用 Microsoft OpenJDK: https://learn.microsoft.com/en-us/java/openjdk/download
3. 设置 JAVA_HOME 环境变量：
   - 右键"此电脑" → 属性 → 高级系统设置 → 环境变量
   - 新建系统变量：`JAVA_HOME` = `C:\Program Files\Microsoft\jdk-17.x.x`
   - 添加到 Path：`%JAVA_HOME%\bin`
4. 验证安装：
```bash
java -version
```

### 3. 安装 Android Studio

1. 下载 Android Studio: https://developer.android.com/studio
2. 安装时选择以下组件：
   - Android SDK
   - Android SDK Platform
   - Android Virtual Device (AVD)
3. 打开 Android Studio → SDK Manager
4. 安装以下组件：
   - Android SDK Platform 33 (Android 13)
   - Android SDK Build-Tools 33.x.x
   - Android Emulator
   - Android SDK Platform-Tools

### 4. 配置 Android SDK 环境变量

1. 设置 ANDROID_HOME 环境变量：
   - 新建系统变量：`ANDROID_HOME` = `C:\Users\你的用户名\AppData\Local\Android\Sdk`
2. 添加到 Path：
   - `%ANDROID_HOME%\platform-tools`
   - `%ANDROID_HOME%\emulator`
   - `%ANDROID_HOME%\tools`
   - `%ANDROID_HOME%\tools\bin`
3. 验证安装：
```bash
adb --version
```

### 5. 安装项目依赖

```bash
cd crystal-energy-mobile
npm install
```

### 6. 启动 Android 模拟器

方法一：通过 Android Studio
1. 打开 Android Studio
2. Tools → Device Manager
3. 创建或启动一个虚拟设备

方法二：通过命令行
```bash
emulator -list-avds
emulator -avd <设备名称>
```

### 7. 运行应用

```bash
# 启动 Metro bundler
npm start

# 在另一个终端运行 Android 应用
npm run android
```

## 常见问题

### 问题 1: SDK location not found

**解决方案**：
1. 在 `android` 目录下创建 `local.properties` 文件
2. 添加内容：
```
sdk.dir=C:\\Users\\你的用户名\\AppData\\Local\\Android\\Sdk
```

### 问题 2: Unable to load script

**解决方案**：
1. 确保 Metro bundler 正在运行（`npm start`）
2. 清除缓存：`npm start -- --reset-cache`
3. 重新构建：`cd android && ./gradlew clean`

### 问题 3: Execution failed for task ':app:installDebug'

**解决方案**：
1. 确保模拟器或设备已连接：`adb devices`
2. 如果没有设备，启动模拟器
3. 重新运行：`npm run android`

### 问题 4: JAVA_HOME is not set

**解决方案**：
1. 检查 JAVA_HOME 环境变量是否正确设置
2. 重启终端或 IDE
3. 验证：`echo %JAVA_HOME%`

## 开发工具推荐

### VS Code 扩展
- React Native Tools
- ESLint
- Prettier
- TypeScript and JavaScript Language Features

### 调试工具
- React Native Debugger
- Flipper (Facebook 的移动应用调试工具)

## 性能优化建议

1. **启用 Hermes 引擎**（已默认启用）
   - 更快的启动时间
   - 更小的内存占用

2. **使用 ProGuard**（发布版本）
   - 代码混淆和优化
   - 减小 APK 大小

3. **图片优化**
   - 使用 WebP 格式
   - 压缩图片资源

## 下一步

完成环境设置后，请查看：
- [README.md](./README.md) - 项目概述和使用说明
- [.kiro/specs/android-mobile-app/](../.kiro/specs/android-mobile-app/) - 详细的需求和设计文档
- [tasks.md](../.kiro/specs/android-mobile-app/tasks.md) - 实现任务列表

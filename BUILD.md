# Crystal Energy Mobile - 构建指南

## 开发环境设置

### 前置要求

1. **Node.js** >= 18.x
2. **Java Development Kit (JDK)** 17
3. **Android Studio** (包含 Android SDK)
4. **React Native CLI**

### 环境配置

```bash
# 安装依赖
npm install

# 确保 Android SDK 环境变量已设置
# Windows: 设置 ANDROID_HOME 环境变量
# macOS/Linux: export ANDROID_HOME=$HOME/Android/Sdk
```

## 构建命令

### 开发调试

```bash
# 启动 Metro bundler
npm start

# 在 Android 设备/模拟器上运行
npx react-native run-android
```

### 运行测试

```bash
# 运行所有测试
npm test -- --forceExit

# 运行特定测试文件
npm test -- --testPathPattern=CalculatorService --forceExit

# 运行测试并生成覆盖率报告
npm test -- --coverage --forceExit
```

### 构建 Release APK

```bash
# 进入 android 目录
cd android

# 构建 release APK
./gradlew assembleRelease

# APK 输出位置
# android/app/build/outputs/apk/release/app-release.apk
```

### 构建 Debug APK

```bash
cd android
./gradlew assembleDebug

# APK 输出位置
# android/app/build/outputs/apk/debug/app-debug.apk
```

## APK 签名配置

### 生成签名密钥

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore crystal-energy.keystore -alias crystal-energy -keyalg RSA -keysize 2048 -validity 10000
```

### 配置签名

1. 将 `crystal-energy.keystore` 放入 `android/app/` 目录

2. 设置环境变量：
   ```bash
   # Windows
   set CRYSTAL_ENERGY_STORE_PASSWORD=your_store_password
   set CRYSTAL_ENERGY_KEY_PASSWORD=your_key_password

   # macOS/Linux
   export CRYSTAL_ENERGY_STORE_PASSWORD=your_store_password
   export CRYSTAL_ENERGY_KEY_PASSWORD=your_key_password
   ```

3. 或在 `android/gradle.properties` 中配置：
   ```properties
   CRYSTAL_ENERGY_STORE_PASSWORD=your_store_password
   CRYSTAL_ENERGY_KEY_PASSWORD=your_key_password
   ```

## 项目结构

```
crystal-energy-mobile/
├── android/                 # Android 原生代码
├── src/
│   ├── components/         # React 组件
│   ├── screens/            # 屏幕组件
│   ├── services/           # 业务逻辑服务
│   ├── types/              # TypeScript 类型定义
│   └── utils/              # 工具函数和常量
├── __tests__/              # 测试文件
├── __mocks__/              # Jest mock 文件
├── App.tsx                 # 应用入口
└── package.json
```

## 常见问题

### Metro bundler 启动失败

```bash
# 清除缓存重启
npm start -- --reset-cache
```

### Android 构建失败

```bash
# 清理构建缓存
cd android
./gradlew clean
cd ..
npx react-native run-android
```

### 测试挂起不结束

```bash
# 使用 --forceExit 参数
npm test -- --forceExit
```

## 版本信息

- **应用 ID**: com.crystalenergy
- **最低 Android 版本**: API 21 (Android 5.0)
- **目标 Android 版本**: API 33 (Android 13)

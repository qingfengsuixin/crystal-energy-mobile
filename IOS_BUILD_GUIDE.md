# Crystal Energy Mobile - iOS 构建完整指南

> 本指南包含两种构建方式：**Mac 本地构建**（推荐）和**云构建服务**（无 Mac 时使用）

---

## 目录

1. [项目 iOS 文件检查](#1-项目-ios-文件检查)
2. [Mac 本地构建指南（推荐）](#2-mac-本地构建指南推荐)
3. [Windows 开发者说明](#3-windows-开发者说明)
4. [云构建方案（无 Mac 时）](#4-云构建方案无-mac-时)
5. [申请 Apple 开发者账号](#5-申请-apple-开发者账号)
6. [分发测试版本](#6-分发测试版本)
7. [常见问题](#7-常见问题)

---

## 1. 项目 iOS 文件检查

### 1.1 已有文件清单 ✅

本项目的 iOS 文件夹结构完整，包含所有必需的 Xcode 项目文件：

**核心 Xcode 项目文件：**
- ✅ `ios/CrystalEnergyMobile.xcodeproj/` - Xcode 项目配置
- ✅ `ios/CrystalEnergyMobile.xcodeproj/project.pbxproj` - 项目构建配置
- ✅ `ios/CrystalEnergyMobile.xcodeproj/xcshareddata/xcschemes/` - 构建方案

**应用源代码：**
- ✅ `ios/CrystalEnergyMobile/AppDelegate.h` - 应用委托头文件
- ✅ `ios/CrystalEnergyMobile/AppDelegate.mm` - 应用委托实现（Objective-C++）
- ✅ `ios/CrystalEnergyMobile/main.m` - 应用入口
- ✅ `ios/CrystalEnergyMobile/Info.plist` - 应用配置信息
- ✅ `ios/CrystalEnergyMobile/LaunchScreen.storyboard` - 启动屏幕
- ✅ `ios/CrystalEnergyMobile/PrivacyInfo.xcprivacy` - 隐私清单（iOS 17+ 必需）

**应用资源：**
- ✅ `ios/CrystalEnergyMobile/Images.xcassets/AppIcon.appiconset/` - 完整的应用图标集

**测试文件：**
- ✅ `ios/CrystalEnergyMobileTests/` - 单元测试

**依赖配置：**
- ✅ `ios/Podfile` - CocoaPods 依赖配置
- ✅ `ios/.xcode.env` - Node 环境配置

### 1.2 需要生成的文件 ⚠️

以下文件不会提交到 Git，需要在 Mac 上首次运行时生成：

- ⚠️ `ios/Pods/` - CocoaPods 依赖库（通过 `pod install` 生成）
- ⚠️ `ios/CrystalEnergyMobile.xcworkspace` - Xcode 工作空间（通过 `pod install` 生成）

**为什么不提交这些文件？**
- `Pods/` 文件夹通常有几百 MB，包含编译后的二进制文件
- 每个开发者应该在自己的机器上生成，确保环境一致
- 这是 React Native 和 CocoaPods 的标准做法

### 1.3 结论

✅ **项目 iOS 文件结构完整，可以直接在 Mac 上使用！**

只需要在 Mac 上运行 `pod install` 来安装依赖，然后就可以用 Xcode 打开并构建。

---

## 2. Mac 本地构建指南（推荐）

### 2.1 系统要求

- macOS 12.0 (Monterey) 或更高版本
- Xcode 14.0 或更高版本
- 至少 8GB RAM（推荐 16GB）
- 至少 30GB 可用磁盘空间

### 2.2 安装必要工具

```bash
# 1. 安装 Homebrew（如果还没有）
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 2. 安装 Node.js（推荐使用 nvm）
brew install nvm
nvm install 18
nvm use 18

# 3. 安装 Watchman（React Native 推荐）
brew install watchman

# 4. 安装 CocoaPods
brew install cocoapods

# 5. 验证安装
node --version    # 应显示 v18.x.x
pod --version     # 应显示 1.x.x
```

### 2.3 安装 Xcode

1. **从 App Store 安装 Xcode**
   - 打开 App Store
   - 搜索 "Xcode"
   - 点击"获取"并等待下载完成（约 12GB）

2. **安装 Xcode Command Line Tools**
   ```bash
   xcode-select --install
   ```

3. **接受 Xcode 许可协议**
   ```bash
   sudo xcodebuild -license accept
   ```

4. **验证安装**
   ```bash
   xcodebuild -version
   # 应显示: Xcode 14.x 或更高
   ```

### 2.4 首次构建步骤

```bash
# 1. 克隆或复制项目到 Mac
cd /path/to/crystal-energy-mobile

# 2. 安装 npm 依赖
npm install

# 3. 安装 iOS 依赖（关键步骤！）
cd ios
pod install
cd ..

# 4. 启动 Metro bundler（在一个终端窗口）
npm start

# 5. 在新终端窗口运行 iOS 应用
npx react-native run-ios
```

### 2.5 使用 Xcode 构建

**重要：必须打开 .xcworkspace 文件，不是 .xcodeproj！**

```bash
# 打开 Xcode 工作空间
open ios/CrystalEnergyMobile.xcworkspace
```

或者在 Finder 中双击 `ios/CrystalEnergyMobile.xcworkspace`

**在 Xcode 中：**

1. **选择目标设备**
   - 点击顶部工具栏的设备选择器
   - 选择一个模拟器（如 iPhone 15）或连接的真机

2. **配置签名（真机测试必需）**
   - 选择项目 → CrystalEnergyMobile target
   - 进入 "Signing & Capabilities" 标签
   - 勾选 "Automatically manage signing"
   - 选择你的 Team（需要 Apple Developer 账号）

3. **运行应用**
   - 点击 ▶️ 运行按钮
   - 或按 `Cmd + R`

4. **打包发布版本**
   - Product → Archive
   - 等待构建完成
   - 在 Organizer 窗口中选择 "Distribute App"
   - 选择分发方式（App Store、Ad Hoc、Enterprise 等）

### 2.6 常用命令

```bash
# 运行在默认模拟器
npx react-native run-ios

# 运行在指定模拟器
npx react-native run-ios --simulator="iPhone 15 Pro"

# 运行在真机
npx react-native run-ios --device

# 清理构建缓存
cd ios
rm -rf build
pod deintegrate
pod install
cd ..

# 重置 Metro bundler 缓存
npx react-native start --reset-cache
```

---

## 3. Windows 开发者说明

### 3.1 Windows 上的限制

❌ **无法在 Windows 上进行 iOS 开发和测试**

原因：
- iOS 模拟器是 Xcode 的一部分，只能在 macOS 上运行
- Xcode 只能在 macOS 上安装
- 这是 Apple 的技术限制，不是 React Native 的问题

### 3.2 Windows 上可以做什么

✅ **可以在 Windows 上进行的工作：**

1. **Android 开发和测试**
   ```bash
   npx react-native run-android
   ```
   详见 `ANDROID_SETUP.md` 文档

2. **代码开发**
   - 编写 TypeScript/JavaScript 代码
   - 使用 TypeScript 类型检查
   - 运行单元测试
   - 使用 ESLint 和 Prettier

3. **真机预览（需要 Mac 首次配置）**
   - 使用 Expo Go 等工具
   - 需要 Mac 首次安装后才能使用

### 3.3 Windows 开发者的 iOS 测试方案

**方案 1：使用 Android 模拟器（推荐日常开发）**
- React Native 的跨平台特性意味着大部分功能在 Android 和 iOS 上表现一致
- 日常开发在 Windows 上用 Android 测试
- 定期在 Mac 上验证 iOS 版本

**方案 2：远程 Mac 服务**
- **MacStadium**、**MacinCloud** 等云端 Mac 服务
- 按小时付费，远程访问 Mac 进行测试
- 成本：约 $20-50/月

**方案 3：借用/租用 Mac**
- 找朋友或同事的 Mac
- 去 Apple Store 或咖啡店
- 租用二手 Mac Mini

**方案 4：使用云构建服务**
- 见下方"云构建方案"章节
- 适合没有 Mac 但需要打包 iOS 应用的情况

### 3.4 推荐的开发流程

```
日常开发（Windows）
    ↓
Android 模拟器测试
    ↓
代码提交到 Git
    ↓
定期（每周/每个里程碑）
    ↓
在 Mac 上测试 iOS 版本
    ↓
发布前完整测试
```

---

## 4. 云构建方案（无 Mac 时）

> 如果你完全没有 Mac 电脑访问权限，可以使用云构建服务


### 4.1 前置准备

| 项目 | 说明 | 费用 |
|-----|------|-----|
| Apple ID | 用于注册开发者账号 | 免费 |
| Apple 开发者账号 | 必需，用于签名和分发 | $99/年 (约 ¥720) |
| Expo 账号 | 用于 EAS Build 云构建 | 免费额度可用 |

```bash
# Node.js >= 18
node --version

# 安装 EAS CLI
npm install -g eas-cli

# 验证安装
eas --version
```

### 4.2 配置 EAS Build

```bash
# 登录 Expo (如果没有账号会引导创建)
eas login

# 初始化 EAS 配置
eas build:configure
```

这会创建 `eas.json` 配置文件。

### 4.3 修改 eas.json 配置

用以下内容替换生成的 `eas.json`：

```json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "ios": {
        "simulator": true
      }
    },
    "preview": {
      "distribution": "internal",
      "ios": {
        "buildConfiguration": "Release"
      }
    },
    "production": {
      "ios": {
        "buildConfiguration": "Release"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@email.com",
        "ascAppId": "your-app-store-connect-app-id"
      }
    }
  }
}
```

### 4.4 执行云端构建

```bash
# 构建内部测试版 (Ad-Hoc 分发)
eas build --platform ios --profile preview

# 构建 App Store 版本
eas build --platform ios --profile production

# 查看构建状态
eas build:list
```

构建过程：
1. 代码上传到 EAS 服务器
2. 在云端 Mac 上编译（约 15-30 分钟）
3. 生成签名的 IPA 文件
4. 提供下载链接

---

## 5. 申请 Apple 开发者账号


### 5.1 注册步骤

1. **访问 Apple Developer 网站**
   - 网址：https://developer.apple.com/programs/

2. **使用 Apple ID 登录**
   - 如果没有 Apple ID，需要先创建一个
   - 建议使用公司邮箱注册

3. **选择账号类型**
   - **个人/个体户**：适合独立开发者，$99/年
   - **组织/公司**：需要 D-U-N-S 编号，$99/年
   - 内部测试选择「个人」账号即可

4. **完成付款**
   - 支持信用卡、借记卡
   - 支付后约 24-48 小时审核通过

5. **接受协议**
   - 登录 [App Store Connect](https://appstoreconnect.apple.com/)
   - 接受所有必要的法律协议


### 5.2 账号激活后需要做的

- [ ] 登录 [Apple Developer Portal](https://developer.apple.com/account/)
- [ ] 登录 [App Store Connect](https://appstoreconnect.apple.com/)
- [ ] 记录您的 **Team ID**（在 Membership 页面查看）

---

## 6. 分发测试版本

### 6.1 方式一：通过 TestFlight（推荐）

TestFlight 是 Apple 官方的测试分发平台，最稳定可靠。

**步骤：**

1. **在 App Store Connect 创建应用**
   - 登录 https://appstoreconnect.apple.com/
   - 点击「我的 App」→「+」→「新建 App」
   - 填写应用信息，Bundle ID 选择之前配置的

2. **上传 IPA 到 App Store Connect**
   ```bash
   # 使用 EAS Submit 自动上传
   eas submit --platform ios
   ```

3. **配置 TestFlight**
   - 在 App Store Connect 中选择您的应用
   - 点击「TestFlight」标签
   - 等待构建处理完成（通常 10-30 分钟）

4. **添加内部测试员**
   - 「内部测试」→「App Store Connect 用户」
   - 最多 100 人，无需审核，即时可用

5. **添加外部测试员**
   - 「外部测试」→ 创建测试群组
   - 最多 10,000 人
   - 首次需要 Apple 审核（1-2 天）

6. **测试员安装**
   - 测试员会收到邮件邀请
   - 下载安装 TestFlight App
   - 通过 TestFlight 安装测试版应用

### 6.2 方式二：Ad-Hoc 分发

适合小规模内部测试，无需 App Store Connect。

**限制：**
- 最多 100 台注册设备/年
- 需要手动收集设备 UDID

**步骤：**

1. **收集测试设备 UDID**
   - 测试员访问 https://udid.io/ 获取设备 UDID
   - 或连接 Mac 使用 Finder/iTunes 查看

2. **注册设备**
   ```bash
   # 通过 EAS 注册设备
   eas device:create
   ```

3. **重新构建包含新设备的 IPA**
   ```bash
   eas build --platform ios --profile preview
   ```

4. **分发 IPA**
   - 使用服务如 [Diawi](https://www.diawi.com/) 
   - 上传 IPA 后生成安装链接
   - 测试员用 Safari 打开链接安装

### 6.3 分发方式对比

| 特性 | TestFlight | Ad-Hoc |
|-----|-----------|--------|
| 设备数量限制 | 10,000 人 | 100 台设备/年 |
| 需要收集 UDID | ❌ 不需要 | ✅ 需要 |
| 需要审核 | 外部测试需要 | 不需要 |
| 版本有效期 | 90 天 | 1 年 |
| 推荐场景 | 大规模测试 | 小团队内测 |

---

## 7. 常见问题

### Mac 本地构建相关

**Q1: 为什么必须打开 .xcworkspace 而不是 .xcodeproj？**

使用 CocoaPods 后，项目依赖被组织在 workspace 中。如果打开 .xcodeproj，Xcode 找不到依赖库，会导致编译失败。

**Q2: pod install 失败怎么办？**

```bash
# 更新 CocoaPods 仓库
pod repo update

# 清理缓存后重试
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..
```

**Q3: Xcode 编译错误："No such module 'React'"**

这通常是因为打开了 .xcodeproj 而不是 .xcworkspace。关闭 Xcode，重新打开 .xcworkspace 文件。

**Q4: 真机运行提示签名错误**

1. 在 Xcode 中选择项目 → Signing & Capabilities
2. 勾选 "Automatically manage signing"
3. 选择你的 Team（需要 Apple Developer 账号）
4. 如果没有付费账号，可以使用免费的个人 Team，但有限制

**Q5: Metro bundler 端口被占用**

```bash
# 查找占用 8081 端口的进程
lsof -ti:8081

# 终止进程
kill -9 $(lsof -ti:8081)

# 或使用其他端口
npx react-native start --port 8082
```

### 云构建相关

**Q6: EAS 构建失败怎么办？**

```bash
# 查看详细构建日志
eas build:view --platform ios

# 清理后重试
rm -rf node_modules
npm install
eas build --platform ios --profile preview --clear-cache
```

**Q7: 证书问题**

```bash
# 重新配置证书
eas credentials

# 撤销并重新创建
# 在菜单中选择 "Remove..." 后重新构建
```

**Q8: Bundle ID 冲突**

如果 Bundle ID 已被占用，修改 `ios/CrystalEnergyMobile/Info.plist` 或在 Xcode 中修改 Bundle Identifier。

**Q9: 构建时间太长**

- 免费账号排队时间较长
- 考虑升级 EAS 付费计划
- 或使用其他云构建服务如 Codemagic

**Q10: 没有 Expo 配置怎么办？**

本项目是纯 React Native 项目，如需使用 EAS Build，需要添加 Expo 兼容层：

```bash
# 安装 expo
npx install-expo-modules@latest

# 这会自动配置项目以兼容 EAS Build
```

### 通用问题

**Q11: 如何更新应用图标？**

```bash
# 使用项目自带的图标更新脚本
npm run update-icon
```

详见 `scripts/update-app-icon/README.md`

**Q12: 如何查看应用日志？**

在 Xcode 中运行应用时，日志会显示在底部的控制台窗口。或者使用：

```bash
# 查看设备日志
xcrun simctl spawn booted log stream --predicate 'processImagePath endswith "CrystalEnergyMobile"'
```

**Q13: React Native 版本升级**

```bash
# 查看当前版本
npx react-native --version

# 升级到最新版本
npx react-native upgrade

# 重新安装 iOS 依赖
cd ios
pod install
cd ..
```

---

## 附录 A：Mac 本地构建快速参考

### 首次设置（一次性）

```bash
# 1. 安装工具
brew install node watchman cocoapods

# 2. 克隆项目
git clone <repository-url>
cd crystal-energy-mobile

# 3. 安装依赖
npm install
cd ios && pod install && cd ..
```

### 日常开发命令

```bash
# 启动开发服务器
npm start

# 运行 iOS 应用（默认模拟器）
npx react-native run-ios

# 运行在指定模拟器
npx react-native run-ios --simulator="iPhone 15 Pro"

# 运行在真机
npx react-native run-ios --device

# 清理并重新构建
cd ios
rm -rf build Pods Podfile.lock
pod install
cd ..
npx react-native start --reset-cache
```

### Xcode 操作

```bash
# 打开项目（必须是 .xcworkspace）
open ios/CrystalEnergyMobile.xcworkspace

# 清理构建缓存
# 在 Xcode 中: Product → Clean Build Folder (Shift + Cmd + K)

# 打包发布
# 在 Xcode 中: Product → Archive
```

---

## 附录 B：云构建快速参考

### EAS Build 常用命令

```bash
# 登录
eas login

# 配置项目
eas build:configure

# 构建内测版
eas build --platform ios --profile preview

# 构建生产版
eas build --platform ios --profile production

# 提交到 App Store
eas submit --platform ios

# 管理证书
eas credentials

# 注册测试设备
eas device:create

# 查看构建列表
eas build:list
```

---

## 附录 C：完整构建流程图

### Mac 本地构建流程

```
┌─────────────────────────────────────────────────────────────────┐
│                    Mac 本地 iOS 构建流程                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
            ┌─────────────────────────────────┐
            │  1. 安装开发工具                 │
            │     - Xcode                     │
            │     - Node.js                   │
            │     - CocoaPods                 │
            └─────────────────────────────────┘
                              │
                              ▼
            ┌─────────────────────────────────┐
            │  2. 克隆项目并安装依赖           │
            │     npm install                 │
            │     cd ios && pod install       │
            └─────────────────────────────────┘
                              │
                              ▼
            ┌─────────────────────────────────┐
            │  3. 打开 Xcode Workspace        │
            │     open ios/*.xcworkspace      │
            └─────────────────────────────────┘
                              │
                              ▼
            ┌─────────────────────────────────┐
            │  4. 配置签名（真机需要）         │
            │     Signing & Capabilities      │
            └─────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   选择目标       │
                    └─────────────────┘
                       │           │
                    模拟器        真机
                       │           │
                       ▼           ▼
          ┌────────────────┐  ┌──────────────┐
          │  点击运行按钮   │  │ 需要开发者账号│
          │  或 Cmd+R      │  │ 连接设备      │
          └────────────────┘  └──────────────┘
                    │
                    ▼
          ┌─────────────────────────────────┐
          │  应用在模拟器/真机上运行         │
          └─────────────────────────────────┘
```

### 云构建流程

```
┌─────────────────────────────────────────────────────────────────┐
│                    iOS 构建发布完整流程                          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
            ┌─────────────────────────────────┐
            │  1. 申请 Apple 开发者账号 ($99)  │
            └─────────────────────────────────┘
                              │
                              ▼
            ┌─────────────────────────────────┐
            │  2. 配置 EAS Build              │
            │     - eas login                 │
            │     - eas build:configure       │
            └─────────────────────────────────┘
                              │
                              ▼
            ┌─────────────────────────────────┐
            │  3. 执行云端构建                 │
            │     eas build --platform ios    │
            │     (等待 15-30 分钟)            │
            └─────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   构建成功？     │
                    └─────────────────┘
                       │           │
                      是           否
                       │           │
                       ▼           ▼
          ┌────────────────┐  ┌──────────────┐
          │  获取 IPA 文件  │  │ 查看日志修复  │
          └────────────────┘  └──────────────┘
                    │
                    ▼
          ┌────────────────────────────────────┐
          │  4. 选择分发方式                    │
          │                                    │
          │  ┌──────────────────────────────┐  │
          │  │ TestFlight (推荐)            │  │
          │  │ - 上传到 App Store Connect   │  │
          │  │ - 邀请测试员                 │  │
          │  └──────────────────────────────┘  │
          │                                    │
          │  ┌──────────────────────────────┐  │
          │  │ Ad-Hoc                       │  │
          │  │ - 收集设备 UDID              │  │
          │  │ - 通过 Diawi 等分发          │  │
          │  └──────────────────────────────┘  │
          └────────────────────────────────────┘
                    │
                    ▼
          ┌─────────────────────────────────┐
          │  5. 测试员安装并测试             │
          └─────────────────────────────────┘
```

---

## 附录 D：相关链接


**官方文档：**
- [React Native 官方文档](https://reactnative.dev/docs/environment-setup)
- [Xcode 文档](https://developer.apple.com/documentation/xcode)
- [CocoaPods 指南](https://guides.cocoapods.org/)
- [Apple Developer Program](https://developer.apple.com/programs/)
- [App Store Connect](https://appstoreconnect.apple.com/)
- [TestFlight 指南](https://developer.apple.com/testflight/)

**云构建服务：**
- [EAS Build 文档](https://docs.expo.dev/build/introduction/)
- [Codemagic](https://codemagic.io/)
- [Bitrise](https://www.bitrise.io/)

**工具和资源：**
- [Diawi 在线分发](https://www.diawi.com/)
- [获取设备 UDID](https://udid.io/)

**项目相关文档：**
- `ANDROID_SETUP.md` - Android 开发环境配置
- `scripts/update-app-icon/README.md` - 应用图标更新指南
- `README.md` - 项目总览

---

> 📅 文档更新时间：2026-01-30
> 
> 💡 本文档包含 Mac 本地构建和云构建两种方案，推荐优先使用 Mac 本地构建
> 
> 🔍 如有问题，请参考官方文档或在项目中提出 Issue

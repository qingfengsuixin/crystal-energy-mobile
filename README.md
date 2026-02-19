# Crystal Energy Mobile - 五维能量水晶分析系统（安卓版）

基于出生日期分析个人五维能量（事业、家庭、情感、灵感才能、健康），并推荐相应的水晶手串的安卓移动应用。

## 功能特性

### 核心功能
- 📊 五维能量雷达图可视化（优化配色方案）
- 💎 智能水晶推荐（单一水晶 + 平衡手串）
- 📈 失衡率计算与展示（优化算法，确保差异化）
- 💾 历史记录保存与查询（本地 SQLite）
- 🖼️ 生成可分享的分析图片（支持背景图）
- 📱 完全离线运行

### 交互模式
- 📝 **表单模式** - 传统表单输入，支持查询历史记录
- 💬 **聊天模式** - 对话式交互，展示当天分析记录

### 安全特性
- 🔐 密码验证系统（100个预生成密码）
- 🔒 加密存储验证状态
- 🛡️ SHA-256 密码哈希验证

### 技术特性
- 🎨 移动端优化的用户界面
- ⚡ 性能优化（React.memo + useMemo）
- 🎯 专业化术语（客户编码、锭制）
- 🧪 完整的测试覆盖（单元测试 + 属性测试）

## 技术栈

- **Framework**: React Native 0.76.0
- **Language**: TypeScript 5.0.4
- **Database**: SQLite (react-native-sqlite-storage)
- **Charts**: react-native-svg（自定义雷达图）
- **Image Generation**: react-native-view-shot
- **File System**: react-native-fs
- **Sharing**: react-native-share
- **Crypto**: crypto-js（密码验证）
- **Testing**: Jest + fast-check（属性测试）

## 项目结构

```
crystal-energy-mobile/
├── src/
│   ├── components/          # React 组件
│   │   ├── chat/           # 聊天模式组件
│   │   ├── RadarChart.tsx  # 雷达图组件
│   │   ├── ShareableResultView.tsx  # 分享视图
│   │   └── ImagePreviewModal.tsx    # 图片预览
│   ├── screens/            # 屏幕组件
│   │   ├── PasswordInputScreen.tsx  # 密码验证页
│   │   ├── ModeSelectScreen.tsx     # 模式选择页
│   │   ├── InputScreen.tsx          # 表单输入页
│   │   ├── ResultScreen.tsx         # 表单结果页
│   │   ├── ChatScreen.tsx           # 聊天页
│   │   └── ChatResultScreen.tsx     # 聊天结果详情页
│   ├── services/           # 业务逻辑服务
│   │   ├── AuthService.ts           # 认证服务
│   │   ├── CryptoService.ts         # 加密服务
│   │   ├── CalculatorService.ts     # 计算服务
│   │   ├── RecommenderService.ts    # 推荐服务
│   │   ├── DatabaseService.ts       # 数据库服务
│   │   └── ImageGeneratorService.ts # 图片生成服务
│   ├── utils/              # 工具函数和常量
│   ├── types/              # TypeScript 类型定义
│   └── assets/             # 静态资源
├── android/                # Android 原生代码
├── scripts/                # 脚本工具
│   ├── generatePasswords.ts         # 密码生成脚本
│   └── update-app-icon/             # 图标更新工具
├── __tests__/              # 测试文件
├── __mocks__/              # Mock 文件
└── App.tsx                 # 应用入口
```

## 开发环境设置

### 前置要求

1. **Node.js** (v18+)
2. **Android Studio** with Android SDK
3. **JDK** (Java Development Kit 17+)
4. **React Native CLI**

### 安装步骤

1. 克隆项目
```bash
cd crystal-energy-mobile
```

2. 安装依赖
```bash
npm install
```

3. 配置 Android SDK
- 设置 ANDROID_HOME 环境变量
- 确保 Android SDK Platform 33 已安装

4. 启动 Metro bundler
```bash
npm start
```

5. 运行 Android 应用
```bash
npm run android
```

## 开发命令

```bash
# 安装依赖
npm install

# 启动开发服务器
npm start

# 运行 Android 应用
npm run android

# 运行测试
npm test

# 查看测试覆盖率
npm test -- --coverage

# 代码检查
npm run lint

# 更新应用图标
npm run update-icon

# 生成密码（开发用）
npx ts-node scripts/generatePasswords.ts

# 构建发布版本
cd android && ./gradlew assembleRelease
```

## 测试

项目包含三种类型的测试：

1. **单元测试**: 测试单个函数和组件
2. **属性测试**: 使用 fast-check 进行基于属性的测试
3. **集成测试**: 测试完整的用户流程

运行测试：
```bash
npm test
```

查看测试覆盖率：
```bash
npm test -- --coverage
```

## 性能优化

项目实施了多项性能优化措施：

1. **组件渲染优化**
   - 使用 React.memo 避免不必要的重渲染
   - 使用 useMemo 缓存计算结果
   - 优化 RadarChart 组件的 SVG 渲染

2. **图片加载优化**
   - 背景图使用 defaultSource 提升加载体验
   - 支持降级方案，确保核心功能不受影响
   - 建议图片尺寸：≤1080x1920，文件大小：≤500KB

3. **代码质量**
   - 完整的 TypeScript 类型定义
   - 详细的代码注释和文档
   - 遵循 React Native 最佳实践

详细信息请参考：`.kiro/specs/ui-enhancements/performance-optimization.md`

## 构建 APK

### Debug 版本
```bash
npm run android
```

### Release 版本
```bash
cd android
./gradlew assembleRelease
```

APK 文件位置：`android/app/build/outputs/apk/release/app-release.apk`

## 使用说明

### 首次使用

1. **密码验证**
   - 启动应用后，首先需要输入验证密码
   - 密码为12位字母数字组合（参考 passwords.md）
   - 验证成功后，状态会被加密保存

2. **选择交互模式**
   - **表单模式**：传统表单输入，支持查询历史记录
   - **聊天模式**：对话式交互，展示当天分析记录

### 表单模式使用

1. **新建分析**
   - 输入出生日期（格式：YYMMDD，如 951026 表示 1995年10月26日）
   - 选择手串珠子数量（默认14颗，范围 8-30）
   - 点击"开始分析"

2. **查询历史记录**
   - 输入记录编号
   - 点击"查询记录"

3. **生成分享图片**
   - 完成分析后，点击"生成分享图片"
   - 可保存到相册或分享给朋友

### 聊天模式使用

1. **发送生日**
   - 直接输入出生日期（支持 19860521 或 860521 格式）
   - 系统自动开始分析（5秒倒计时）

2. **查看结果**
   - 分析完成后显示结果卡片
   - 点击卡片查看详细信息

3. **历史记录**
   - 自动显示当天的所有分析记录
   - 支持点击查看详情

## 五维-水晶对应关系

| 维度 | 代表颜色 | 推荐水晶 |
|------|----------|----------|
| 事业 | 黄色 | 黄水晶、虎眼石 |
| 家庭 | 粉色 | 粉水晶、草莓晶 |
| 情感 | 蓝色 | 海蓝宝、蓝纹玛瑙 |
| 灵感才能 | 紫色 | 紫水晶、舒俱来 |
| 健康 | 绿色 | 绿幽灵、东陵玉 |

## 计算逻辑

### 五维得分计算（优化版）
基于出生日期数字拆解，通过年月日的不同组合计算各维度得分。

**算法特点**：
- 得分范围：15-95分
- 基准线：60分（代表平衡状态）
- 强制失衡逻辑：确保至少一个维度低于60分
- 激进策略：75%的样本应用差异化增强，确保失衡率 >= 50%

**计算公式**：
```
维度得分 = 基数(50) + 主因素 + 次因素 + 随机偏移
```

### 失衡率计算
```
失衡率 = Σ|用户得分 - 60| / (60 × 5) × 100%
```

**说明**：
- 失衡率越低，能量越平衡
- 失衡率越高，某些维度需要加强
- 优化后的算法确保大部分用户失衡率 >= 50%

### 平衡手串推荐
根据各维度与基准线（60分）的差距比例，智能分配珠子数量：
1. 找出低于60分的维度
2. 根据缺失程度分配珠子数量
3. 缺得越多，分配的珠子越多

## 许可证

MIT

## 版本历史

### v1.0.0 (2026-01-30) - 第一阶段完成 ✅

**核心功能**
- ✅ 五维能量计算系统（优化算法）
- ✅ 水晶推荐系统（单一水晶 + 平衡手串）
- ✅ 雷达图可视化（SVG 自定义实现）
- ✅ 历史记录管理（SQLite 本地存储）
- ✅ 图片生成与分享功能

**安全系统**
- ✅ 密码验证系统（100个预生成密码）
- ✅ 加密存储（SHA-256 + AES-256）
- ✅ 验证状态持久化

**交互模式**
- ✅ 表单模式（传统输入 + 查询）
- ✅ 聊天模式（对话式交互）
- ✅ 模式选择页面

**测试覆盖**
- ✅ 单元测试（所有服务和组件）
- ✅ 属性测试（fast-check）
- ✅ 集成测试（完整流程）
- ✅ 测试覆盖率 > 80%

**开发工具**
- ✅ 应用图标更新工具（自动化脚本）
- ✅ 密码生成工具
- ✅ 完整的类型定义

**性能优化**
- ✅ React.memo 组件优化
- ✅ useMemo 计算缓存
- ✅ 背景图加载优化
- ✅ 组件重渲染优化

**UI/UX**
- ✅ 优化雷达图配色（淡橙色 + 蓝紫色）
- ✅ 页面背景图支持
- ✅ 专业化术语（客户编码、锭制）
- ✅ 移动端适配优化

---

### v0.0.1 (2026-01-14) - 项目初始化
- 项目初始化
- 基础架构搭建
- TypeScript 配置
- Android 配置

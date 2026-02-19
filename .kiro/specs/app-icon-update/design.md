# Design Document: App Icon Update

## Overview

本设计文档描述了将 fengmian.png 转换并应用为 React Native 应用图标的技术实现方案。该方案使用 Node.js 脚本和 Sharp 图像处理库来自动化图标生成、替换和验证过程。

核心设计原则：
- 自动化优先：最小化手动操作
- 跨平台支持：同时处理 iOS 和 Android
- 验证完整性：确保所有图标正确生成和放置
- 错误处理：提供清晰的错误信息和恢复建议

## Architecture

系统采用单一脚本架构，包含以下主要模块：

```
Icon Update System
├── Image Validator (图像验证器)
│   └── 验证源图片格式和尺寸
├── Icon Generator (图标生成器)
│   ├── iOS Icon Generator
│   └── Android Icon Generator
├── File Manager (文件管理器)
│   ├── iOS File Replacer
│   └── Android File Replacer
├── Config Manager (配置管理器)
│   └── iOS Contents.json 更新器
└── Verification System (验证系统)
    ├── File Existence Checker
    └── Dimension Validator
```

工作流程：
1. 验证源图片 (fengmian.png)
2. 生成所有必需尺寸的图标
3. 替换 iOS 图标文件并更新 Contents.json
4. 替换 Android 图标文件到各个 mipmap 目录
5. 验证所有文件正确生成和放置
6. 生成操作报告

## Components and Interfaces

### 1. Image Validator

**职责**: 验证源图片的有效性

**接口**:
```typescript
interface ImageValidator {
  validateSourceImage(imagePath: string): Promise<ValidationResult>
}

interface ValidationResult {
  isValid: boolean
  width: number
  height: number
  format: string
  errors: string[]
}
```

**实现细节**:
- 使用 Sharp 库读取图片元数据
- 检查格式是否为 PNG
- 检查尺寸是否至少为 1024x1024
- 检查图片是否为正方形（推荐但非必需）

### 2. Icon Generator

**职责**: 从源图片生成各种尺寸的图标

**接口**:
```typescript
interface IconGenerator {
  generateIcons(sourcePath: string, outputDir: string): Promise<GeneratedIcons>
}

interface GeneratedIcons {
  ios: IconFile[]
  android: IconFile[]
}

interface IconFile {
  path: string
  size: number
  scale: string  // iOS: @1x, @2x, @3x; Android: mdpi, hdpi, etc.
  actualSize: { width: number, height: number }
}
```

**iOS 图标规格**:
```typescript
const IOS_ICON_SIZES = [
  { size: 20, scales: ['@2x', '@3x'], idiom: 'iphone' },
  { size: 29, scales: ['@2x', '@3x'], idiom: 'iphone' },
  { size: 40, scales: ['@2x', '@3x'], idiom: 'iphone' },
  { size: 60, scales: ['@2x', '@3x'], idiom: 'iphone' },
  { size: 1024, scales: ['@1x'], idiom: 'ios-marketing' }
]
```

**Android 图标规格**:
```typescript
const ANDROID_ICON_SIZES = [
  { density: 'mdpi', size: 48 },
  { density: 'hdpi', size: 72 },
  { density: 'xhdpi', size: 96 },
  { density: 'xxhdpi', size: 144 },
  { density: 'xxxhdpi', size: 192 }
]
```

**实现细节**:
- 使用 Sharp 的 resize() 方法进行高质量缩放
- 使用 lanczos3 算法保证缩放质量
- 对于非正方形源图片，使用 fit: 'cover' 和 position: 'center' 进行裁剪
- 保持 PNG 格式和透明度

### 3. File Manager

**职责**: 管理图标文件的复制和替换

**接口**:
```typescript
interface FileManager {
  replaceIOSIcons(icons: IconFile[], targetDir: string): Promise<void>
  replaceAndroidIcons(icons: IconFile[], targetDir: string): Promise<void>
  ensureDirectoryExists(dirPath: string): Promise<void>
}
```

**iOS 文件命名规范**:
- 格式: `icon-{size}@{scale}.png`
- 示例: `icon-20@2x.png`, `icon-60@3x.png`, `icon-1024@1x.png`

**Android 文件命名规范**:
- 标准图标: `ic_launcher.png`
- 圆形图标: `ic_launcher_round.png`
- 两种图标使用相同的源图片

**实现细节**:
- 使用 Node.js fs.promises API 进行文件操作
- 在复制前备份现有文件（可选）
- 确保目标目录存在，不存在则创建
- 使用原子操作避免部分失败

### 4. Config Manager

**职责**: 更新 iOS Contents.json 配置文件

**接口**:
```typescript
interface ConfigManager {
  updateContentsJSON(iconsDir: string, icons: IconFile[]): Promise<void>
}

interface ContentsJSON {
  images: ImageEntry[]
  info: {
    author: string
    version: number
  }
}

interface ImageEntry {
  filename: string
  idiom: string
  scale: string
  size: string
}
```

**实现细节**:
- 读取现有的 Contents.json
- 为每个生成的图标创建对应的 ImageEntry
- 保持 info 部分不变
- 使用 JSON.stringify 格式化输出（2 空格缩进）
- 验证 JSON 格式有效性

### 5. Verification System

**职责**: 验证图标文件的完整性和正确性

**接口**:
```typescript
interface VerificationSystem {
  verifyIOSIcons(targetDir: string): Promise<VerificationReport>
  verifyAndroidIcons(targetDir: string): Promise<VerificationReport>
}

interface VerificationReport {
  success: boolean
  checkedFiles: number
  missingFiles: string[]
  incorrectSizes: Array<{
    file: string
    expected: { width: number, height: number }
    actual: { width: number, height: number }
  }>
  errors: string[]
}
```

**验证步骤**:
1. 检查所有必需的文件是否存在
2. 使用 Sharp 读取每个文件的实际尺寸
3. 比较实际尺寸与预期尺寸
4. 验证 iOS Contents.json 的有效性
5. 生成详细的验证报告

## Data Models

### IconConfig

```typescript
interface IconConfig {
  sourcePath: string
  iosTargetDir: string
  androidTargetDir: string
  tempDir: string
}

const DEFAULT_CONFIG: IconConfig = {
  sourcePath: './fengmian.png',
  iosTargetDir: './ios/CrystalEnergyMobile/Images.xcassets/AppIcon.appiconset',
  androidTargetDir: './android/app/src/main/res',
  tempDir: './temp-icons'
}
```

### OperationReport

```typescript
interface OperationReport {
  timestamp: string
  success: boolean
  sourceImage: {
    path: string
    size: { width: number, height: number }
    format: string
  }
  generatedIcons: {
    ios: number
    android: number
  }
  replacedFiles: {
    ios: string[]
    android: string[]
  }
  verification: {
    ios: VerificationReport
    android: VerificationReport
  }
  errors: string[]
  warnings: string[]
}
```

## Correctness Properties

*属性（Property）是关于系统行为的形式化陈述，应该在所有有效执行中保持为真。属性是人类可读规范和机器可验证正确性保证之间的桥梁。*

在编写正确性属性之前，让我先分析每个验收标准的可测试性：


### Property Reflection

在编写正确性属性之前，我需要审查所有可测试的验收标准，识别逻辑上冗余的属性：

**冗余分析**:

1. **图标生成完整性** (1.2 和 1.3): 这两个属性都在测试"生成的图标集合是否包含所有必需的尺寸"。可以合并为一个综合属性。

2. **文件存在性验证** (4.1 和 4.2): 这两个属性都在测试"验证系统是否能检测缺失的文件"。可以合并为一个综合属性。

3. **文件命名规范** (2.2 和 3.2): 虽然针对不同平台，但都在测试文件命名是否符合规范。可以作为一个综合属性的两个部分。

4. **保留其他文件** (2.5 和 3.4): 这两个属性都在测试"替换操作不破坏现有的非图标文件"。可以合并为一个综合属性。

5. **配置文件完整性** (2.3 和 2.4): 2.4 实际上是 2.3 的子集（JSON 有效性和完整性都是"正确引用"的一部分）。可以合并。

**保留的独特属性**:
- 输入验证 (1.1)
- 图标生成完整性 (1.2 + 1.3 合并)
- 宽高比保持 (1.4)
- iOS 文件放置和命名 (2.1 + 2.2 合并)
- Android 文件放置和命名 (3.1 + 3.2 合并)
- iOS 配置文件完整性 (2.3 + 2.4 合并)
- 目录自动创建 (3.3)
- 保留非图标文件 (2.5 + 3.4 合并)
- 验证系统完整性 (4.1 + 4.2 + 4.3 合并)
- iOS 配置验证 (4.4)
- 错误报告 (4.5 + 5.4 合并)
- 操作报告生成 (5.5)

### Correctness Properties

基于上述分析，以下是系统的正确性属性：

**Property 1: 输入图片验证**

*For any* 输入图片文件，如果图片格式为 PNG 且尺寸至少为 1024x1024 像素，则系统应接受该图片；否则应拒绝并提供明确的错误信息。

**Validates: Requirements 1.1**

---

**Property 2: 图标生成完整性**

*For any* 有效的源图片，生成的图标集合应包含所有必需的尺寸：
- iOS: 20@2x, 20@3x, 29@2x, 29@3x, 40@2x, 40@3x, 60@2x, 60@3x, 1024@1x
- Android: 48 (mdpi), 72 (hdpi), 96 (xhdpi), 144 (xxhdpi), 192 (xxxhdpi)

每个生成的图标文件的实际尺寸应与预期尺寸完全匹配。

**Validates: Requirements 1.2, 1.3**

---

**Property 3: 宽高比保持**

*For any* 正方形源图片（宽度 = 高度），生成的所有图标都应保持正方形（宽度 = 高度）。

**Validates: Requirements 1.4**

---

**Property 4: iOS 文件放置和命名**

*For any* 生成的 iOS 图标集合，所有图标文件应：
1. 被复制到 `ios/CrystalEnergyMobile/Images.xcassets/AppIcon.appiconset/` 目录
2. 使用符合规范的文件名格式：`icon-{size}@{scale}.png`（例如：`icon-20@2x.png`）

**Validates: Requirements 2.1, 2.2**

---

**Property 5: iOS 配置文件完整性**

*For any* iOS 图标替换操作，`Contents.json` 文件应：
1. 格式有效（可被 JSON 解析器解析）
2. 包含所有图标文件的引用条目
3. 每个条目包含正确的 filename, idiom, scale, size 字段

**Validates: Requirements 2.3, 2.4**

---

**Property 6: Android 文件放置和命名**

*For any* 生成的 Android 图标集合，所有图标文件应：
1. 被复制到对应的 mipmap 目录（mipmap-mdpi, mipmap-hdpi, mipmap-xhdpi, mipmap-xxhdpi, mipmap-xxxhdpi）
2. 使用统一的文件名：`ic_launcher.png` 和 `ic_launcher_round.png`

**Validates: Requirements 3.1, 3.2**

---

**Property 7: 目录自动创建**

*For any* 不存在的目标 mipmap 目录，系统应在复制图标文件前自动创建该目录。

**Validates: Requirements 3.3**

---

**Property 8: 保留非图标文件**

*For any* 图标替换操作（iOS 或 Android），目标目录中的非图标文件应在操作前后保持不变（文件存在性和内容都不变）。

**Validates: Requirements 2.5, 3.4**

---

**Property 9: 验证系统完整性**

*For any* 图标替换操作完成后，验证系统应能够：
1. 检测所有必需的图标文件是否存在（iOS 和 Android）
2. 验证每个图标文件的实际尺寸是否与预期匹配
3. 对于任何缺失或尺寸不正确的文件，返回 `success: false` 和详细的错误列表

**Validates: Requirements 4.1, 4.2, 4.3**

---

**Property 10: iOS 配置验证**

*For any* iOS 图标替换操作完成后，验证系统应能够：
1. 解析 `Contents.json` 文件
2. 确认所有图标文件都在 JSON 中被引用
3. 对于任何格式错误或缺失的引用，返回详细的错误信息

**Validates: Requirements 4.4**

---

**Property 11: 错误报告完整性**

*For any* 失败的操作（输入验证失败、文件操作失败、验证失败），系统应提供包含以下信息的错误报告：
1. 错误类型和位置
2. 具体的错误描述
3. 失败的文件或操作列表

**Validates: Requirements 4.5, 5.4**

---

**Property 12: 操作报告生成**

*For any* 成功完成的图标更新操作，系统应生成包含以下信息的操作报告：
1. 源图片信息（路径、尺寸、格式）
2. 生成的图标数量（iOS 和 Android 分别统计）
3. 替换的文件列表（iOS 和 Android 分别列出）
4. 验证结果摘要

**Validates: Requirements 5.5**

## Error Handling

### 错误类型和处理策略

**1. 输入验证错误**
- 源图片不存在
- 源图片格式不是 PNG
- 源图片尺寸小于 1024x1024
- 源图片无法被 Sharp 读取

处理策略：
- 立即终止操作
- 提供清晰的错误信息，说明具体问题
- 建议用户检查源图片

**2. 文件系统错误**
- 目标目录不可写
- 磁盘空间不足
- 文件权限问题

处理策略：
- 在开始操作前检查目录权限
- 捕获文件操作异常
- 提供具体的文件路径和权限信息
- 建议用户检查文件系统权限

**3. 图标生成错误**
- Sharp 库处理失败
- 内存不足

处理策略：
- 捕获 Sharp 异常
- 记录失败的尺寸和操作
- 尝试继续处理其他尺寸（部分失败策略）
- 在最终报告中标记失败的图标

**4. 配置文件错误**
- Contents.json 格式无效
- 无法写入 Contents.json

处理策略：
- 在更新前备份现有的 Contents.json
- 验证生成的 JSON 格式
- 如果写入失败，尝试恢复备份
- 提供详细的 JSON 错误信息

**5. 验证错误**
- 生成的文件缺失
- 文件尺寸不正确
- Contents.json 引用不完整

处理策略：
- 不终止操作，但标记为失败
- 生成详细的验证报告
- 列出所有问题和缺失的文件
- 建议用户重新运行脚本

### 错误恢复机制

**备份策略**:
- 在替换文件前，可选地备份现有图标到临时目录
- 备份 Contents.json 文件
- 如果操作失败，提供恢复命令

**原子操作**:
- 先生成所有图标到临时目录
- 验证生成的图标完整性
- 只有在所有图标都成功生成后才开始替换
- 使用事务性文件操作（先写临时文件，再重命名）

**日志记录**:
- 记录每个操作步骤
- 记录文件路径和操作结果
- 在失败时提供完整的操作日志

## Testing Strategy

本项目采用双重测试策略，结合单元测试和基于属性的测试（Property-Based Testing, PBT）来确保全面的代码覆盖和正确性验证。

### 测试方法概述

**单元测试**:
- 用于验证特定示例、边缘情况和错误条件
- 测试具体的输入输出场景
- 验证组件之间的集成点
- 关注点：具体的 bug 捕获和回归测试

**基于属性的测试**:
- 用于验证跨所有输入的通用属性
- 通过随机化实现全面的输入覆盖
- 验证上述定义的 12 个正确性属性
- 关注点：通用正确性和边缘情况发现

两种测试方法是互补的：单元测试捕获具体的 bug，而属性测试验证通用的正确性。

### 测试工具选择

**Property-Based Testing 库**: fast-check (已在 package.json 中)
- 成熟的 TypeScript/JavaScript PBT 库
- 支持复杂的数据生成器
- 与 Jest 集成良好

**图像处理测试**: Sharp
- 用于验证生成的图标尺寸
- 用于创建测试用的源图片

**文件系统测试**: Node.js fs.promises + mock-fs
- 用于模拟文件系统操作
- 用于测试文件创建和替换

### Property-Based Testing 配置

**测试配置**:
- 每个属性测试运行最少 100 次迭代
- 使用 fast-check 的 `fc.assert` 和 `fc.property`
- 每个测试标记为：`Feature: app-icon-update, Property {N}: {property_text}`

**数据生成器**:
```typescript
// 生成有效的源图片（1024x1024 或更大）
const validSourceImageArb = fc.record({
  width: fc.integer({ min: 1024, max: 4096 }),
  height: fc.integer({ min: 1024, max: 4096 }),
  format: fc.constant('png')
})

// 生成无效的源图片
const invalidSourceImageArb = fc.oneof(
  fc.record({ width: fc.integer({ max: 1023 }), height: fc.integer(), format: fc.constant('png') }),
  fc.record({ width: fc.integer(), height: fc.integer({ max: 1023 }), format: fc.constant('png') }),
  fc.record({ width: fc.integer(), height: fc.integer(), format: fc.constantFrom('jpg', 'gif', 'bmp') })
)

// 生成图标尺寸配置
const iconSizeArb = fc.record({
  size: fc.integer({ min: 20, max: 1024 }),
  scale: fc.constantFrom('@1x', '@2x', '@3x')
})
```

### 单元测试覆盖

**Image Validator 测试**:
- 测试有效的 PNG 图片（1024x1024）
- 测试尺寸过小的图片（1023x1023）
- 测试非 PNG 格式（JPG, GIF）
- 测试不存在的文件
- 测试损坏的图片文件

**Icon Generator 测试**:
- 测试生成所有 iOS 尺寸
- 测试生成所有 Android 尺寸
- 测试正方形图片的宽高比保持
- 测试非正方形图片的裁剪
- 测试生成的文件格式为 PNG

**File Manager 测试**:
- 测试 iOS 文件复制到正确目录
- 测试 Android 文件复制到正确目录
- 测试文件命名规范
- 测试目录自动创建
- 测试保留非图标文件

**Config Manager 测试**:
- 测试 Contents.json 生成
- 测试 Contents.json 格式有效性
- 测试所有图标都被引用
- 测试更新现有的 Contents.json

**Verification System 测试**:
- 测试检测缺失的文件
- 测试检测尺寸不正确的文件
- 测试 Contents.json 验证
- 测试生成详细的错误报告

### 集成测试

**端到端测试**:
1. 创建测试用的源图片
2. 运行完整的图标更新流程
3. 验证所有 iOS 图标正确生成和放置
4. 验证所有 Android 图标正确生成和放置
5. 验证 Contents.json 正确更新
6. 验证操作报告生成

**错误场景测试**:
1. 测试源图片不存在的情况
2. 测试目标目录不可写的情况
3. 测试磁盘空间不足的情况（模拟）
4. 测试部分文件生成失败的情况

### 测试执行

**运行所有测试**:
```bash
npm test
```

**运行属性测试**:
```bash
npm test -- --testNamePattern="Property"
```

**运行单元测试**:
```bash
npm test -- --testNamePattern="Unit"
```

**测试覆盖率**:
```bash
npm test -- --coverage
```

目标覆盖率：
- 语句覆盖率：> 90%
- 分支覆盖率：> 85%
- 函数覆盖率：> 90%
- 行覆盖率：> 90%

## Implementation Notes

### 技术栈

- **运行时**: Node.js >= 18
- **语言**: TypeScript
- **图像处理**: Sharp (高性能 Node.js 图像处理库)
- **文件操作**: Node.js fs.promises API
- **测试框架**: Jest + fast-check
- **命令行**: Node.js 原生 process.argv 或 commander.js

### 依赖安装

需要添加的依赖：
```bash
npm install --save-dev sharp @types/sharp
```

Sharp 已经是一个成熟的库，不需要从头实现图像处理功能。

### 脚本结构

```
scripts/
└── update-app-icon.ts    # 主脚本
    ├── validators/
    │   └── imageValidator.ts
    ├── generators/
    │   ├── iosIconGenerator.ts
    │   └── androidIconGenerator.ts
    ├── managers/
    │   ├── fileManager.ts
    │   └── configManager.ts
    ├── verifiers/
    │   └── verificationSystem.ts
    └── utils/
        ├── constants.ts
        └── logger.ts
```

### 使用方式

**基本使用**:
```bash
npm run update-icon
# 或
node scripts/update-app-icon.js
```

**指定源图片**:
```bash
npm run update-icon -- --source ./path/to/icon.png
```

**跳过验证**（不推荐）:
```bash
npm run update-icon -- --skip-verification
```

**生成备份**:
```bash
npm run update-icon -- --backup
```

### 性能考虑

- Sharp 使用 libvips，性能优秀
- 并行生成多个尺寸的图标（使用 Promise.all）
- 对于大图片，考虑内存使用
- 生成的图标总大小约 < 5MB

### 平台兼容性

- macOS: 完全支持（iOS 和 Android）
- Windows: 完全支持（iOS 和 Android）
- Linux: 完全支持（iOS 和 Android）

Sharp 是跨平台的，不依赖于特定操作系统。

### 未来扩展

可能的扩展功能：
1. 支持自适应图标（Android Adaptive Icons）
2. 支持 iPad 和 Apple Watch 图标
3. 支持自动生成启动屏幕
4. 支持图标背景色自定义
5. 支持批量处理多个图标
6. 集成到 CI/CD 流程

## Diagram

### 系统流程图

```mermaid
flowchart TD
    Start([开始]) --> ValidateInput[验证源图片]
    ValidateInput -->|无效| Error1[报告错误并退出]
    ValidateInput -->|有效| CreateTemp[创建临时目录]
    
    CreateTemp --> GenerateIOS[生成 iOS 图标]
    CreateTemp --> GenerateAndroid[生成 Android 图标]
    
    GenerateIOS --> VerifyIOSGen{验证 iOS 图标}
    GenerateAndroid --> VerifyAndroidGen{验证 Android 图标}
    
    VerifyIOSGen -->|失败| Error2[报告错误并退出]
    VerifyAndroidGen -->|失败| Error2
    
    VerifyIOSGen -->|成功| ReplaceIOS[替换 iOS 图标]
    VerifyAndroidGen -->|成功| ReplaceAndroid[替换 Android 图标]
    
    ReplaceIOS --> UpdateContents[更新 Contents.json]
    UpdateContents --> VerifyIOS[验证 iOS 安装]
    ReplaceAndroid --> VerifyAndroid[验证 Android 安装]
    
    VerifyIOS --> GenerateReport[生成操作报告]
    VerifyAndroid --> GenerateReport
    
    GenerateReport --> Cleanup[清理临时文件]
    Cleanup --> Success([完成])
    
    Error1 --> End([结束])
    Error2 --> End
```

### 组件交互图

```mermaid
sequenceDiagram
    participant CLI as CLI Script
    participant IV as Image Validator
    participant IG as Icon Generator
    participant FM as File Manager
    participant CM as Config Manager
    participant VS as Verification System
    
    CLI->>IV: validateSourceImage(path)
    IV-->>CLI: ValidationResult
    
    CLI->>IG: generateIcons(source, tempDir)
    IG->>IG: Generate iOS icons
    IG->>IG: Generate Android icons
    IG-->>CLI: GeneratedIcons
    
    CLI->>FM: replaceIOSIcons(icons, targetDir)
    FM->>FM: Copy files
    FM-->>CLI: Success
    
    CLI->>CM: updateContentsJSON(dir, icons)
    CM->>CM: Read existing JSON
    CM->>CM: Update entries
    CM->>CM: Write JSON
    CM-->>CLI: Success
    
    CLI->>FM: replaceAndroidIcons(icons, targetDir)
    FM->>FM: Ensure directories exist
    FM->>FM: Copy files
    FM-->>CLI: Success
    
    CLI->>VS: verifyIOSIcons(targetDir)
    VS->>VS: Check file existence
    VS->>VS: Verify dimensions
    VS->>VS: Validate Contents.json
    VS-->>CLI: VerificationReport
    
    CLI->>VS: verifyAndroidIcons(targetDir)
    VS->>VS: Check file existence
    VS->>VS: Verify dimensions
    VS-->>CLI: VerificationReport
    
    CLI->>CLI: Generate operation report
```

## Summary

本设计提供了一个完整的、自动化的解决方案，用于将 fengmian.png 转换并应用为 React Native 应用的图标。设计的关键特点：

1. **自动化**: 单一脚本完成所有操作，最小化手动干预
2. **验证完整**: 多层验证确保图标正确生成和放置
3. **错误处理**: 全面的错误检测和清晰的错误报告
4. **跨平台**: 同时支持 iOS 和 Android
5. **可测试**: 12 个正确性属性，支持属性测试和单元测试
6. **可维护**: 模块化设计，清晰的职责分离

该设计满足所有需求，并提供了扩展性以支持未来的功能增强。

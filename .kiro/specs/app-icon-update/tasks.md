# Implementation Plan: App Icon Update

## Overview

本实现计划将 fengmian.png 转换并应用为 React Native 应用（五维能量水晶）的图标。实现采用 TypeScript 和 Node.js，使用 Sharp 库进行图像处理，通过自动化脚本完成图标生成、替换和验证的完整流程。

实现策略：
1. 先实现核心功能模块（验证、生成、文件管理）
2. 实现配置管理和验证系统
3. 集成所有模块到主脚本
4. 添加测试覆盖

## Tasks

- [x] 1. 项目设置和依赖安装
  - 安装 Sharp 图像处理库：`npm install --save-dev sharp @types/sharp`
  - 创建脚本目录结构：`scripts/update-app-icon/`
  - 创建 TypeScript 配置（如果需要）
  - 设置常量文件，定义所有图标尺寸规格
  - _Requirements: 5.1_

- [x] 2. 实现图像验证器 (Image Validator)
  - [x] 2.1 创建 ImageValidator 类和接口
    - 实现 `validateSourceImage()` 方法
    - 使用 Sharp 读取图片元数据
    - 验证格式为 PNG
    - 验证尺寸至少为 1024x1024
    - 返回 ValidationResult 对象
    - _Requirements: 1.1_
  
  - [x] 2.2 编写 Property 1 的属性测试
    - **Property 1: 输入图片验证**
    - **Validates: Requirements 1.1**
    - 使用 fast-check 生成有效和无效的图片配置
    - 测试至少 100 次迭代
    - 标记为：`Feature: app-icon-update, Property 1: Input image validation`
  
  - [x] 2.3 编写 ImageValidator 的单元测试
    - 测试有效的 PNG 图片（1024x1024）
    - 测试尺寸过小的图片
    - 测试非 PNG 格式
    - 测试不存在的文件
    - _Requirements: 1.1_

- [x] 3. 实现图标生成器 (Icon Generator)
  - [x] 3.1 创建 iOS 图标生成器
    - 定义 iOS 图标尺寸常量（20@2x, 20@3x, 29@2x, 29@3x, 40@2x, 40@3x, 60@2x, 60@3x, 1024@1x）
    - 实现 `generateIOSIcons()` 方法
    - 使用 Sharp 的 resize() 方法，配置 lanczos3 算法
    - 为每个尺寸生成 PNG 图标
    - 使用正确的文件命名：`icon-{size}@{scale}.png`
    - _Requirements: 1.2, 1.4_
  
  - [x] 3.2 创建 Android 图标生成器
    - 定义 Android 图标尺寸常量（48/mdpi, 72/hdpi, 96/xhdpi, 144/xxhdpi, 192/xxxhdpi）
    - 实现 `generateAndroidIcons()` 方法
    - 为每个密度生成两个版本：ic_launcher.png 和 ic_launcher_round.png
    - _Requirements: 1.3, 1.4_
  
  - [x] 3.3 编写 Property 2 和 Property 3 的属性测试
    - **Property 2: 图标生成完整性**
    - **Property 3: 宽高比保持**
    - **Validates: Requirements 1.2, 1.3, 1.4**
    - 使用 fast-check 生成随机的有效源图片
    - 验证生成的图标集合包含所有必需尺寸
    - 验证正方形图片生成的图标也是正方形
    - 测试至少 100 次迭代
  
  - [x] 3.4 编写 Icon Generator 的单元测试
    - 测试生成所有 iOS 尺寸
    - 测试生成所有 Android 尺寸
    - 测试生成的文件格式为 PNG
    - 测试文件命名正确
    - _Requirements: 1.2, 1.3_

- [ ] 4. 实现文件管理器 (File Manager)
  - [x] 4.1 创建 FileManager 类
    - 实现 `ensureDirectoryExists()` 方法
    - 实现 `replaceIOSIcons()` 方法
    - 实现 `replaceAndroidIcons()` 方法
    - 使用 Node.js fs.promises API
    - 复制文件到正确的目标目录
    - _Requirements: 2.1, 2.2, 3.1, 3.2, 3.3_
  
  - [ ] 4.2 编写 Property 4, 6, 7, 8 的属性测试
    - **Property 4: iOS 文件放置和命名**
    - **Property 6: Android 文件放置和命名**
    - **Property 7: 目录自动创建**
    - **Property 8: 保留非图标文件**
    - **Validates: Requirements 2.1, 2.2, 2.5, 3.1, 3.2, 3.3, 3.4**
    - 测试文件复制到正确位置
    - 测试文件命名符合规范
    - 测试目录自动创建
    - 测试非图标文件不被删除
    - 测试至少 100 次迭代
  
  - [ ] 4.3 编写 FileManager 的单元测试
    - 测试 iOS 文件复制
    - 测试 Android 文件复制到各个 mipmap 目录
    - 测试目录不存在时自动创建
    - 测试保留现有的非图标文件
    - _Requirements: 2.1, 2.5, 3.1, 3.3, 3.4_

- [ ] 5. 实现配置管理器 (Config Manager)
  - [x] 5.1 创建 ConfigManager 类
    - 实现 `updateContentsJSON()` 方法
    - 读取现有的 Contents.json（如果存在）
    - 为每个 iOS 图标创建 ImageEntry
    - 生成完整的 ContentsJSON 对象
    - 使用 JSON.stringify 格式化输出（2 空格缩进）
    - 写入到 iOS AppIcon.appiconset 目录
    - _Requirements: 2.3, 2.4_
  
  - [ ] 5.2 编写 Property 5 的属性测试
    - **Property 5: iOS 配置文件完整性**
    - **Validates: Requirements 2.3, 2.4**
    - 测试 Contents.json 格式有效
    - 测试包含所有图标文件引用
    - 测试每个条目包含必需字段
    - 测试至少 100 次迭代
  
  - [ ] 5.3 编写 ConfigManager 的单元测试
    - 测试生成有效的 JSON 格式
    - 测试所有图标都被引用
    - 测试更新现有的 Contents.json
    - 测试 JSON 字段正确性
    - _Requirements: 2.3, 2.4_

- [ ] 6. 实现验证系统 (Verification System)
  - [x] 6.1 创建 VerificationSystem 类
    - 实现 `verifyIOSIcons()` 方法
    - 实现 `verifyAndroidIcons()` 方法
    - 检查所有必需文件是否存在
    - 使用 Sharp 验证每个文件的实际尺寸
    - 验证 iOS Contents.json 的有效性和完整性
    - 生成详细的 VerificationReport
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_
  
  - [ ] 6.2 编写 Property 9, 10, 11 的属性测试
    - **Property 9: 验证系统完整性**
    - **Property 10: iOS 配置验证**
    - **Property 11: 错误报告完整性**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 5.4**
    - 测试检测缺失文件
    - 测试检测尺寸不正确的文件
    - 测试 Contents.json 验证
    - 测试错误报告包含必需信息
    - 测试至少 100 次迭代
  
  - [ ] 6.3 编写 VerificationSystem 的单元测试
    - 测试检测缺失的 iOS 图标
    - 测试检测缺失的 Android 图标
    - 测试检测尺寸不正确的文件
    - 测试 Contents.json 验证
    - 测试生成详细的错误报告
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ] 7. 实现主脚本和集成
  - [x] 7.1 创建主脚本 update-app-icon.ts
    - 解析命令行参数（源图片路径、选项）
    - 集成所有模块：ImageValidator, IconGenerator, FileManager, ConfigManager, VerificationSystem
    - 实现完整的工作流程：验证 → 生成 → 替换 → 验证
    - 实现错误处理和日志记录
    - 生成操作报告（OperationReport）
    - _Requirements: 5.1, 5.2, 5.5_
  
  - [x] 7.2 添加日志和进度显示
    - 创建 Logger 工具类
    - 在每个操作步骤显示进度信息
    - 使用不同的日志级别（info, warn, error）
    - 在控制台显示友好的操作摘要
    - _Requirements: 5.3_
  
  - [ ] 7.3 编写 Property 12 的属性测试
    - **Property 12: 操作报告生成**
    - **Validates: Requirements 5.5**
    - 测试报告包含源图片信息
    - 测试报告包含生成的图标数量
    - 测试报告包含替换的文件列表
    - 测试报告包含验证结果
    - 测试至少 100 次迭代

- [ ] 8. 添加 npm 脚本和文档
  - [x] 8.1 更新 package.json
    - 添加 `update-icon` 脚本：`"update-icon": "ts-node scripts/update-app-icon/index.ts"`
    - 确保 TypeScript 编译配置正确
    - _Requirements: 5.1_
  
  - [x] 8.2 创建使用文档
    - 在项目根目录创建 ICON_UPDATE.md
    - 说明如何使用脚本
    - 提供命令行选项说明
    - 提供故障排除指南
    - _Requirements: 5.1_

- [x] 9. 端到端集成测试
  - [x] 9.1 编写端到端测试
    - 创建测试用的源图片
    - 运行完整的图标更新流程
    - 验证所有 iOS 图标正确生成和放置
    - 验证所有 Android 图标正确生成和放置
    - 验证 Contents.json 正确更新
    - 验证操作报告生成
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.3, 3.1, 4.1, 4.2, 5.5_
  
  - [x] 9.2 编写错误场景测试
    - 测试源图片不存在
    - 测试源图片格式无效
    - 测试源图片尺寸过小
    - 测试目标目录不可写（模拟）
    - 验证错误信息清晰
    - _Requirements: 1.1, 4.5, 5.4_

- [ ] 10. Checkpoint - 确保所有测试通过
  - 运行所有单元测试：`npm test`
  - 运行所有属性测试：`npm test -- --testNamePattern="Property"`
  - 检查测试覆盖率：`npm test -- --coverage`
  - 确保覆盖率达到目标（语句 > 90%, 分支 > 85%）
  - 如有问题，请询问用户

- [ ] 11. 实际执行图标更新
  - [ ] 11.1 备份现有图标（可选）
    - 备份 iOS AppIcon.appiconset 目录
    - 备份 Android mipmap 目录
    - _Requirements: 2.5, 3.4_
  
  - [x] 11.2 运行图标更新脚本
    - 执行：`npm run update-icon`
    - 验证脚本成功完成
    - 检查生成的操作报告
    - _Requirements: 5.1, 5.5_
  
  - [ ] 11.3 手动验证图标
    - 在 iOS 模拟器或设备上检查应用图标
    - 在 Android 模拟器或设备上检查应用图标
    - 确认图标显示正确
    - _Requirements: 4.1, 4.2_

- [x] 12. Final Checkpoint - 最终验证
  - 确认所有图标文件已正确生成和放置
  - 确认 iOS Contents.json 已正确更新
  - 确认应用在两个平台上都能正确显示新图标
  - 确认所有测试通过
  - 如有任何问题，请询问用户

## Notes

- 所有任务都是必需的，包括测试任务，以确保全面的质量保证
- 每个任务都引用了具体的需求编号，便于追溯
- Checkpoint 任务确保增量验证
- 属性测试验证通用正确性属性
- 单元测试验证具体示例和边缘情况
- 建议先完成核心功能，再添加测试覆盖

# Requirements Document

## Introduction

本规范定义了将 fengmian.png 图片转换并应用为 React Native 应用（五维能量水晶 - CrystalEnergyMobile）在 iOS 和 Android 平台上的应用图标的需求。该过程包括图标尺寸转换、文件替换和验证。

## Glossary

- **Source_Image**: 位于项目根目录的 fengmian.png 原始图片文件
- **Icon_Generator**: 负责将源图片转换为多种尺寸图标的工具或脚本
- **iOS_Icon_Set**: iOS 平台所需的所有尺寸的应用图标集合
- **Android_Icon_Set**: Android 平台所需的所有尺寸的应用图标集合
- **Asset_Catalog**: iOS 的 Images.xcassets/AppIcon.appiconset 资源目录
- **Mipmap_Directories**: Android 的 mipmap-* 资源目录（包括 mdpi, hdpi, xhdpi, xxhdpi, xxxhdpi）
- **Contents_JSON**: iOS Asset Catalog 中的 Contents.json 配置文件

## Requirements

### Requirement 1: 图标尺寸生成

**User Story:** 作为开发者，我想要从源图片生成所有必需的图标尺寸，以便在 iOS 和 Android 平台上正确显示应用图标。

#### Acceptance Criteria

1. WHEN Source_Image 存在且有效时，THE Icon_Generator SHALL 验证图片格式为 PNG 且尺寸至少为 1024x1024 像素
2. WHEN 生成 iOS 图标时，THE Icon_Generator SHALL 创建以下尺寸的图标：
   - 20x20 (@1x, @2x, @3x)
   - 29x29 (@1x, @2x, @3x)
   - 40x40 (@1x, @2x, @3x)
   - 60x60 (@2x, @3x)
   - 76x76 (@1x, @2x)
   - 83.5x83.5 (@2x)
   - 1024x1024 (@1x)
3. WHEN 生成 Android 图标时，THE Icon_Generator SHALL 创建以下尺寸的图标：
   - 48x48 (mdpi)
   - 72x72 (hdpi)
   - 96x96 (xhdpi)
   - 144x144 (xxhdpi)
   - 192x192 (xxxhdpi)
4. WHEN 生成图标时，THE Icon_Generator SHALL 保持源图片的宽高比并使用高质量的缩放算法
5. WHEN 生成的图标尺寸不是正方形时，THE Icon_Generator SHALL 在中心位置裁剪或添加透明背景

### Requirement 2: iOS 图标替换

**User Story:** 作为开发者，我想要将生成的图标正确放置到 iOS 项目中，以便应用在 iOS 设备上显示新图标。

#### Acceptance Criteria

1. WHEN 替换 iOS 图标时，THE System SHALL 将生成的 iOS_Icon_Set 复制到 ios/CrystalEnergyMobile/Images.xcassets/AppIcon.appiconset/ 目录
2. WHEN 复制图标文件时，THE System SHALL 使用符合 iOS 命名规范的文件名（例如：icon-20@2x.png, icon-60@3x.png）
3. WHEN 更新图标文件时，THE System SHALL 更新或创建 Contents_JSON 文件以正确引用所有图标文件
4. WHEN Contents_JSON 文件被更新时，THE System SHALL 确保 JSON 格式有效且包含所有必需的图标条目
5. WHEN 图标文件被替换时，THE System SHALL 保留 Asset_Catalog 中的其他资源文件

### Requirement 3: Android 图标替换

**User Story:** 作为开发者，我想要将生成的图标正确放置到 Android 项目中，以便应用在 Android 设备上显示新图标。

#### Acceptance Criteria

1. WHEN 替换 Android 图标时，THE System SHALL 将对应尺寸的图标复制到相应的 Mipmap_Directories：
   - 48x48 → android/app/src/main/res/mipmap-mdpi/
   - 72x72 → android/app/src/main/res/mipmap-hdpi/
   - 96x96 → android/app/src/main/res/mipmap-xhdpi/
   - 144x144 → android/app/src/main/res/mipmap-xxhdpi/
   - 192x192 → android/app/src/main/res/mipmap-xxxhdpi/
2. WHEN 复制图标文件时，THE System SHALL 使用统一的文件名 ic_launcher.png 和 ic_launcher_round.png
3. WHEN 目标目录不存在时，THE System SHALL 创建必需的 Mipmap_Directories
4. WHEN 图标文件被替换时，THE System SHALL 保留 Mipmap_Directories 中的其他资源文件

### Requirement 4: 图标验证

**User Story:** 作为开发者，我想要验证图标是否正确应用，以便确保应用在两个平台上都能正确显示新图标。

#### Acceptance Criteria

1. WHEN 图标替换完成后，THE System SHALL 验证所有必需的 iOS 图标文件存在于 Asset_Catalog 中
2. WHEN 图标替换完成后，THE System SHALL 验证所有必需的 Android 图标文件存在于对应的 Mipmap_Directories 中
3. WHEN 验证图标文件时，THE System SHALL 检查每个文件的尺寸是否与预期匹配
4. WHEN 验证 iOS 图标时，THE System SHALL 确认 Contents_JSON 文件格式正确且引用了所有图标文件
5. IF 任何必需的图标文件缺失或尺寸不正确，THEN THE System SHALL 报告详细的错误信息

### Requirement 5: 工具和自动化

**User Story:** 作为开发者，我想要使用自动化工具来简化图标生成和替换过程，以便减少手动操作和错误。

#### Acceptance Criteria

1. THE System SHALL 提供一个自动化脚本或工具来执行完整的图标更新流程
2. WHEN 执行自动化工具时，THE System SHALL 接受源图片路径作为输入参数
3. WHEN 自动化工具运行时，THE System SHALL 显示进度信息和操作日志
4. IF 自动化工具执行失败，THEN THE System SHALL 提供清晰的错误信息和恢复建议
5. WHEN 自动化工具完成时，THE System SHALL 生成操作摘要报告，包括生成和替换的文件列表

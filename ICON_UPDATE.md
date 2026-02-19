# App Icon Update Guide

本文档说明如何使用自动化脚本更新 React Native 应用（五维能量水晶）的图标。

## 前提条件

- Node.js >= 18
- npm 或 yarn
- 源图标文件（PNG 格式，至少 1024x1024 像素）

## 快速开始

### 1. 准备源图标

确保你的源图标文件满足以下要求：
- **格式**: PNG
- **最小尺寸**: 1024x1024 像素
- **推荐**: 正方形图片（宽度 = 高度）

默认情况下，脚本会使用项目根目录的 `fengmian.png` 文件。

### 2. 运行更新脚本

```bash
npm run update-icon
```

脚本将自动：
1. 验证源图标
2. 生成所有必需的 iOS 和 Android 图标尺寸
3. 替换项目中的图标文件
4. 更新 iOS 的 Contents.json 配置
5. 验证安装是否正确
6. 生成操作报告

### 3. 查看结果

脚本完成后，会在项目根目录生成 `icon-update-report.json` 文件，包含详细的操作报告。

## 命令行选项

### 使用自定义源图标

```bash
npm run update-icon -- --source ./path/to/your-icon.png
```

### 启用详细日志

```bash
npm run update-icon -- --verbose
```

### 跳过验证步骤（不推荐）

```bash
npm run update-icon -- --skip-verification
```

### 查看帮助信息

```bash
npm run update-icon -- --help
```

## 完整选项列表

| 选项 | 简写 | 说明 | 默认值 |
|------|------|------|--------|
| `--source` | `-s` | 源图标文件路径 | `./fengmian.png` |
| `--verbose` | `-v` | 启用详细日志输出 | `false` |
| `--skip-verification` | | 跳过验证步骤 | `false` |
| `--help` | `-h` | 显示帮助信息 | - |

## 生成的图标

### iOS 图标

脚本会生成以下 iOS 图标（共 9 个）：

| 尺寸 | 缩放 | 像素尺寸 | 用途 |
|------|------|----------|------|
| 20pt | @2x, @3x | 40×40, 60×60 | 通知图标 |
| 29pt | @2x, @3x | 58×58, 87×87 | 设置图标 |
| 40pt | @2x, @3x | 80×80, 120×120 | Spotlight 图标 |
| 60pt | @2x, @3x | 120×120, 180×180 | 应用图标 |
| 1024pt | @1x | 1024×1024 | App Store 图标 |

所有图标将被放置在：
```
ios/CrystalEnergyMobile/Images.xcassets/AppIcon.appiconset/
```

### Android 图标

脚本会为每个密度生成 2 个图标（共 10 个）：

| 密度 | 像素尺寸 | 目录 |
|------|----------|------|
| mdpi | 48×48 | `mipmap-mdpi/` |
| hdpi | 72×72 | `mipmap-hdpi/` |
| xhdpi | 96×96 | `mipmap-xhdpi/` |
| xxhdpi | 144×144 | `mipmap-xxhdpi/` |
| xxxhdpi | 192×192 | `mipmap-xxxhdpi/` |

每个密度目录包含：
- `ic_launcher.png` - 标准启动图标
- `ic_launcher_round.png` - 圆形启动图标

所有图标将被放置在：
```
android/app/src/main/res/mipmap-*/
```

## 操作报告

脚本完成后会生成 `icon-update-report.json`，包含以下信息：

```json
{
  "timestamp": "2025-01-30T12:00:00.000Z",
  "success": true,
  "sourceImage": {
    "path": "./fengmian.png",
    "size": { "width": 1024, "height": 1024 },
    "format": "png"
  },
  "generatedIcons": {
    "ios": 9,
    "android": 10
  },
  "replacedFiles": {
    "ios": ["icon-20@2x.png", "icon-20@3x.png", ...],
    "android": ["mipmap-mdpi/ic_launcher.png", ...]
  },
  "verification": {
    "ios": { "success": true, "checkedFiles": 9, ... },
    "android": { "success": true, "checkedFiles": 10, ... }
  },
  "errors": [],
  "warnings": []
}
```

## 故障排除

### 问题：源图标验证失败

**错误信息**: "Image width (XXXpx) is less than minimum required (1024px)"

**解决方案**:
- 确保源图标至少为 1024×1024 像素
- 使用图像编辑软件调整图标大小
- 确保图标为 PNG 格式

### 问题：非正方形图标警告

**警告信息**: "Source image is not square. Icons will be center-cropped."

**说明**:
- 这是一个警告，不会阻止脚本运行
- 脚本会自动将图标居中裁剪为正方形
- 建议使用正方形源图标以获得最佳效果

### 问题：验证失败

**错误信息**: "iOS verification failed: Missing files: ..."

**解决方案**:
1. 检查目标目录是否存在
2. 确保有写入权限
3. 重新运行脚本
4. 如果问题持续，使用 `--verbose` 查看详细日志

### 问题：权限被拒绝

**错误信息**: "EACCES: permission denied"

**解决方案**:
- 确保对目标目录有写入权限
- 在 macOS/Linux 上，可能需要使用 `sudo`（不推荐）
- 检查文件所有权和权限设置

### 问题：Sharp 库错误

**错误信息**: "Something went wrong installing the 'sharp' module"

**解决方案**:
```bash
# 重新安装 sharp
npm uninstall sharp
npm install --save-dev sharp

# 或清除缓存后重新安装
npm cache clean --force
npm install
```

## 高级用法

### 批量更新多个图标

如果需要为不同环境使用不同图标：

```bash
# 开发环境
npm run update-icon -- --source ./icons/dev-icon.png

# 生产环境
npm run update-icon -- --source ./icons/prod-icon.png
```

### 集成到 CI/CD

在 CI/CD 流程中使用：

```yaml
# .github/workflows/update-icons.yml
- name: Update App Icons
  run: |
    npm install
    npm run update-icon -- --source ./assets/app-icon.png
```

### 验证现有图标

如果只想验证现有图标而不更新：

```bash
# 使用现有图标作为源，然后检查验证报告
npm run update-icon -- --source ./ios/CrystalEnergyMobile/Images.xcassets/AppIcon.appiconset/icon-1024@1x.png
```

## 最佳实践

1. **使用版本控制**: 将源图标文件提交到 Git，方便团队协作
2. **定期验证**: 在重大更新前运行脚本验证图标完整性
3. **保留备份**: 首次运行前备份现有图标
4. **测试设备**: 在真实设备上测试新图标的显示效果
5. **文档记录**: 记录图标更新的时间和原因

## 注意事项

- 脚本会覆盖现有的图标文件，请确保已备份重要文件
- 非正方形图标会被居中裁剪，可能导致部分内容丢失
- 建议在更新后在 iOS 模拟器和 Android 模拟器中测试
- Contents.json 的 info 部分会被保留（如果存在）
- 脚本不会删除目标目录中的其他文件

## 支持

如果遇到问题：
1. 查看 `icon-update-report.json` 中的错误信息
2. 使用 `--verbose` 选项获取详细日志
3. 检查本文档的故障排除部分
4. 查看项目的 GitHub Issues

## 相关文档

- [React Native 图标指南](https://reactnative.dev/docs/image)
- [iOS 人机界面指南 - 应用图标](https://developer.apple.com/design/human-interface-guidelines/app-icons)
- [Android 应用图标指南](https://developer.android.com/guide/practices/ui_guidelines/icon_design_launcher)

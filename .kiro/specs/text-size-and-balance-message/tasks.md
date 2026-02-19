# 实施任务列表 - 文字大小调整与平衡手链提示优化

## 任务概述

本任务列表将UI优化需求分解为可执行的开发任务。这是一个小型优化项目，主要涉及常量配置更新和显示文字修改。

---

## 任务列表

- [x] 1. 更新常量配置文件





  - 在 `src/utils/constants.ts` 中将 `RADAR_SIDE_LABEL_FONT_SIZE` 从32更新为36
  - 在 `LABEL_TEXTS` 对象中添加 `BALANCE_GOOD_MESSAGE` 常量，值为"平衡手链组合需要主播专门定制"
  - 添加清晰的注释说明修改原因
  - _Requirements: 1.1, 1.2, 2.1_

- [ ]* 1.1 为常量配置编写单元测试
  - 验证 `RADAR_SIDE_LABEL_FONT_SIZE` 值为36
  - 验证 `BALANCE_GOOD_MESSAGE` 文字正确
  - _Requirements: 1.1, 1.2, 2.1_

- [x] 2. 更新 ResultScreen 组件





  - 在平衡手链推荐区域，将硬编码的"能量平衡良好"文字替换为 `LABEL_TEXTS.BALANCE_GOOD_MESSAGE` 常量引用
  - 确保导入新增的常量
  - 验证组件在平衡状态下显示新文字
  - _Requirements: 2.1, 2.2_

- [ ]* 2.1 为 ResultScreen 组件编写单元测试
  - 测试平衡状态下显示新提示文字
  - 测试不显示旧的"能量平衡良好"文字
  - **Property 3**: 平衡提示文字正确性
  - **Validates: Requirements 2.1, 2.2**
  - _Requirements: 2.1, 2.2_

- [x] 3. 更新 ShareableResultView 组件





  - 在平衡手链推荐区域，将硬编码的"能量平衡良好"文字替换为 `LABEL_TEXTS.BALANCE_GOOD_MESSAGE` 常量引用
  - 确保导入新增的常量
  - 确保与 ResultScreen 的修改保持一致
  - _Requirements: 2.4_

- [ ]* 3.1 为 ShareableResultView 组件编写单元测试
  - 测试分享图片中显示新提示文字
  - 测试与 ResultScreen 的文字一致性
  - **Property 4**: 分享图片一致性
  - **Validates: Requirements 1.4, 2.4**
  - _Requirements: 2.4_

- [x] 4. 验证 RadarChart 组件





  - 确认 RadarChart 组件已正确使用 `RADAR_SIDE_LABEL_FONT_SIZE` 常量
  - 在不同屏幕尺寸上测试侧边文字显示效果
  - 验证文字不与其他元素重叠
  - _Requirements: 1.1, 1.2, 1.3_

- [ ]* 4.1 为 RadarChart 组件编写单元测试
  - 测试侧边文字使用正确的字体大小（36号）
  - 测试文字不与其他元素重叠
  - **Property 1**: 侧边文字字体大小
  - **Property 2**: 侧边文字无重叠
  - **Validates: Requirements 1.1, 1.2, 1.3**
  - _Requirements: 1.1, 1.2, 1.3_

- [x] 5. 集成测试和视觉验证





  - 运行完整的端到端测试流程
  - 在实际设备上验证文字大小变化
  - 验证平衡手链提示文字显示正确
  - 生成分享图片并验证一致性
  - _Requirements: All_

- [ ]* 5.1 视觉回归测试
  - 截取更新后的雷达图进行对比
  - 验证侧边文字大小增大效果
  - 截取平衡手链推荐区域进行对比
  - 验证新提示文字显示效果
  - _Requirements: 1.1, 1.2, 2.1_

- [x] 6. 兼容性测试





  - 在不同屏幕尺寸设备上测试（小屏、中屏、大屏）
  - 验证36号字体在各种设备上的显示效果
  - 确保文字不会因为增大而导致布局问题
  - 验证新提示文字在各种设备上的可读性
  - _Requirements: 1.3, 2.3_

---

## 任务执行说明

1. **任务顺序**: 按照列表顺序执行任务
2. **测试任务**: 标记为可选（*）的测试任务可根据项目需求决定是否执行
3. **验证**: 每完成一个任务后，应进行基本的功能验证
4. **简单修改**: 这是一个小型优化项目，修改范围小，风险低

## 检查点

- **检查点 1** (任务 1-2 完成后): 验证常量配置和 ResultScreen 更新
- **检查点 2** (任务 3-4 完成后): 验证 ShareableResultView 和 RadarChart
- **检查点 3** (任务 5-6 完成后): 完整的集成测试和兼容性验证

## 预估工作量

- **常量配置更新**: 0.1天
- **ResultScreen 组件更新**: 0.2天
- **ShareableResultView 组件更新**: 0.2天
- **RadarChart 验证**: 0.1天
- **集成和测试**: 0.4天
- **总计**: 约1天

## 风险和注意事项

1. **字体大小**: 需要确保36号字体在小屏设备上不会导致布局问题
2. **文字重叠**: 增大字体后需要验证不与其他元素重叠
3. **一致性**: 确保 ResultScreen 和 ShareableResultView 的修改保持一致
4. **向后兼容**: 确保修改不影响现有功能和历史数据

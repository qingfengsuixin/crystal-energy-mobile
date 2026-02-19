# 设计文档 - 文字大小调整与平衡手链提示优化

## 概述

本设计文档描述了两项UI优化的技术实现方案：

1. **增大雷达图侧边文字**: 将"水晶"和"推荐"文字从32号增大到36号或更大
2. **优化平衡手链提示**: 将"能量平衡良好"改为"平衡手链组合需要主播专门定制"

这些改进主要涉及常量配置更新和组件显示逻辑的微调，实现简单且影响范围可控。

## 架构

### 受影响的组件

```
src/utils/constants.ts
├── RADAR_SIDE_LABEL_FONT_SIZE (32 → 36+)
└── LABEL_TEXTS.BALANCE_GOOD_MESSAGE (新增)

src/components/RadarChart.tsx
└── 侧边文字字体大小引用常量

src/screens/ResultScreen.tsx
└── 平衡手链推荐区域显示逻辑

src/components/ShareableResultView.tsx
└── 平衡手链推荐区域显示逻辑
```

### 数据流

```
常量配置更新
    ↓
RadarChart 组件读取新字体大小
    ↓
ResultScreen 读取新提示文字
    ↓
ShareableResultView 读取新提示文字
    ↓
用户看到更新后的界面
```

## 组件和接口

### 1. 常量配置修改

**文件**: `src/utils/constants.ts`

**修改内容**:

```typescript
// 修改前
export const RADAR_SIDE_LABEL_FONT_SIZE = 32;

// 修改后
export const RADAR_SIDE_LABEL_FONT_SIZE = 36;

// 新增
export const LABEL_TEXTS = {
  // ... 现有配置
  
  /**
   * 平衡手链推荐 - 能量平衡良好时的提示文字
   * 【说明】引导用户获取主播定制服务
   */
  BALANCE_GOOD_MESSAGE: '平衡手链组合需要主播专门定制',
};
```

### 2. RadarChart 组件

**文件**: `src/components/RadarChart.tsx`

**当前实现**: 已经使用 `RADAR_SIDE_LABEL_FONT_SIZE` 常量

**无需修改**: 组件会自动读取更新后的常量值

**验证点**: 确保侧边文字在增大后不与雷达图其他元素重叠

### 3. ResultScreen 组件

**文件**: `src/screens/ResultScreen.tsx`

**修改位置**: 平衡手链推荐区域的条件渲染逻辑

**修改前**:
```typescript
if (imbalancedDimensions.length === 0) {
  return (
    <View style={styles.balanceGoodContainer}>
      <Text style={styles.balanceGoodText} testID="balance-good-message">
        能量平衡良好
      </Text>
    </View>
  );
}
```

**修改后**:
```typescript
if (imbalancedDimensions.length === 0) {
  return (
    <View style={styles.balanceGoodContainer}>
      <Text style={styles.balanceGoodText} testID="balance-good-message">
        {LABEL_TEXTS.BALANCE_GOOD_MESSAGE}
      </Text>
    </View>
  );
}
```

### 4. ShareableResultView 组件

**文件**: `src/components/ShareableResultView.tsx`

**修改内容**: 与 ResultScreen 保持一致的修改

**确保**: 分享图片中显示相同的提示文字

## 数据模型

### 常量更新

```typescript
// src/utils/constants.ts

/**
 * 雷达图侧边文字字体大小 - 36号
 * 【作用】定义雷达图左右两侧"水晶"和"推荐"文字的字体大小
 * 【说明】增大字体使侧边文字更加醒目（需求1.1, 1.2）
 */
export const RADAR_SIDE_LABEL_FONT_SIZE = 36;

export const LABEL_TEXTS = {
  // ... 现有配置
  
  /**
   * 平衡手链推荐 - 能量平衡良好时的提示文字
   * 【说明】引导用户获取主播定制服务（需求2.1）
   */
  BALANCE_GOOD_MESSAGE: '平衡手链组合需要主播专门定制',
};
```

## 正确性属性

*属性是一个特征或行为，应该在系统的所有有效执行中保持为真——本质上是关于系统应该做什么的正式陈述。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。*

### Property 1: 侧边文字字体大小
*对于任何*雷达图渲染，左侧"水晶"和右侧"推荐"文字的字体大小应为36号或更大
**验证: Requirements 1.1, 1.2**

### Property 2: 侧边文字无重叠
*对于任何*雷达图渲染，增大后的侧边文字不应与雷达图的其他元素（维度标签、图表线条等）产生视觉重叠
**验证: Requirements 1.3**

### Property 3: 平衡提示文字正确性
*对于任何*没有失衡维度的分析结果，系统应显示"平衡手链组合需要主播专门定制"文字，且不应显示"能量平衡良好"文字
**验证: Requirements 2.1, 2.2**

### Property 4: 分享图片一致性
*对于任何*生成的分享图片，雷达图侧边文字的字体大小和平衡手链提示文字应与结果页面保持一致
**验证: Requirements 1.4, 2.4**

## 错误处理

### 1. 常量未定义

- **场景**: 新增的 `BALANCE_GOOD_MESSAGE` 常量未正确导入
- **处理**: 使用硬编码的默认文字作为降级方案
- **用户体验**: 确保文字始终可见

### 2. 字体大小过大导致布局问题

- **场景**: 36号字体在某些小屏设备上可能导致文字重叠
- **处理**: 通过样式调整确保文字间距合理
- **用户体验**: 在各种屏幕尺寸上测试验证

## 测试策略

### 单元测试

1. **常量测试**
   - 验证 `RADAR_SIDE_LABEL_FONT_SIZE` 值为36
   - 验证 `BALANCE_GOOD_MESSAGE` 文字正确

2. **RadarChart 测试**
   - 验证侧边文字使用正确的字体大小
   - 验证文字不与其他元素重叠

3. **ResultScreen 测试**
   - 验证平衡状态下显示新提示文字
   - 验证不显示旧的"能量平衡良好"文字

4. **ShareableResultView 测试**
   - 验证分享图片中的文字与结果页面一致

### 视觉回归测试

1. **字体大小对比**
   - 截图对比侧边文字大小变化
   - 验证文字清晰度和可读性

2. **布局验证**
   - 验证文字不与其他元素重叠
   - 验证整体布局协调性

### 兼容性测试

1. **不同屏幕尺寸**
   - 小屏设备（5英寸以下）
   - 中屏设备（5-6英寸）
   - 大屏设备（6英寸以上）

2. **不同分辨率**
   - 低分辨率设备
   - 高分辨率设备

## 实现注意事项

### 1. 性能考虑

- **字体渲染**: 字体大小变化不应影响渲染性能
- **组件重渲染**: 常量变化不会触发不必要的重渲染

### 2. 可维护性

- **常量集中管理**: 所有文字和样式配置在 constants.ts 中
- **组件解耦**: 组件通过常量引用，便于统一修改

### 3. 用户体验

- **视觉平衡**: 确保增大的文字不破坏整体视觉平衡
- **信息清晰**: 新提示文字更好地引导用户行为

### 4. 向后兼容

- **数据兼容**: 不影响现有数据和历史记录
- **功能兼容**: 仅修改显示文字，不改变业务逻辑

## 技术栈

- **React Native**: 0.72+
- **TypeScript**: 4.9+
- **react-native-svg**: 用于雷达图绘制

## 迁移策略

### 部署步骤

1. 更新 `src/utils/constants.ts` 中的常量配置
2. 更新 `src/screens/ResultScreen.tsx` 中的显示逻辑
3. 更新 `src/components/ShareableResultView.tsx` 中的显示逻辑
4. 运行单元测试验证修改
5. 进行视觉回归测试
6. 在不同设备上进行兼容性测试
7. 构建并发布新版本

### 回滚方案

如果发现问题，可以快速回滚：
1. 将 `RADAR_SIDE_LABEL_FONT_SIZE` 改回32
2. 将提示文字改回"能量平衡良好"
3. 重新构建发布

## 设计决策

### 1. 为什么选择36号字体？

**决策**: 将侧边文字从32号增大到36号

**理由**:
- 增大12.5%，视觉效果明显提升
- 不会过大导致布局问题
- 在各种屏幕尺寸上都能良好显示

### 2. 为什么修改平衡提示文字？

**决策**: 将"能量平衡良好"改为"平衡手链组合需要主播专门定制"

**理由**:
- 更好地引导用户获取定制服务
- 强化业务转化路径
- 提供更明确的行动指引

### 3. 为什么使用常量配置？

**决策**: 将文字和字体大小定义为常量

**理由**:
- 便于统一管理和修改
- 提高代码可维护性
- 确保多处使用时的一致性

## 影响范围评估

### 低风险修改

- 仅涉及常量配置和显示文字
- 不改变业务逻辑和数据结构
- 修改范围小，易于测试和验证

### 预期影响

- **用户体验**: 提升视觉效果和业务引导
- **性能**: 无影响
- **兼容性**: 完全向后兼容
- **维护性**: 提高代码可维护性

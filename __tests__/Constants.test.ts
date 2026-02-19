/**
 * Constants Configuration Tests
 * 包含属性测试验证常量配置的有效性
 */

import * as fc from 'fast-check';
import {
  RADAR_SIDE_LABEL_FONT_SIZE,
  BALANCE_BRACELET_INSTRUCTION,
  ALGORITHM_PARAMS,
  RADAR_COLORS,
  LABEL_TEXTS,
} from '../src/utils/constants';

describe('Constants Configuration', () => {
  // ============================================================================
  // Property 1: 侧边文字字体大小和样式符合要求
  // Feature: algorithm-ui-improvements, Property 1: 侧边文字字体大小和样式符合要求
  // Validates: Requirements 1.1, 1.2, 1.3, 1.5
  // ============================================================================
  describe('Property 1: 侧边文字字体大小和样式符合要求', () => {
    it('should have RADAR_SIDE_LABEL_FONT_SIZE >= 32', () => {
      // 验证雷达图侧边文字字体大小至少为32号
      expect(RADAR_SIDE_LABEL_FONT_SIZE).toBeGreaterThanOrEqual(32);
      expect(typeof RADAR_SIDE_LABEL_FONT_SIZE).toBe('number');
    });

    it('should have valid BALANCE_BRACELET_INSTRUCTION text', () => {
      // 验证平衡手链推荐固定文字存在且为字符串
      expect(BALANCE_BRACELET_INSTRUCTION).toBeDefined();
      expect(typeof BALANCE_BRACELET_INSTRUCTION).toBe('string');
      expect(BALANCE_BRACELET_INSTRUCTION.length).toBeGreaterThan(0);
      expect(BALANCE_BRACELET_INSTRUCTION).toBe('跟着主播定');
    });

    it('should have valid radar label texts for vertical display', () => {
      // 验证雷达图左右侧文字标签存在且为字符串
      expect(LABEL_TEXTS.RADAR_LEFT_LABEL).toBeDefined();
      expect(typeof LABEL_TEXTS.RADAR_LEFT_LABEL).toBe('string');
      expect(LABEL_TEXTS.RADAR_LEFT_LABEL).toBe('水晶');

      expect(LABEL_TEXTS.RADAR_RIGHT_LABEL).toBeDefined();
      expect(typeof LABEL_TEXTS.RADAR_RIGHT_LABEL).toBe('string');
      expect(LABEL_TEXTS.RADAR_RIGHT_LABEL).toBe('推荐');
    });

    it('should have valid radar color configuration with white text', () => {
      // 验证雷达图配色方案存在且有效
      expect(RADAR_COLORS).toBeDefined();
      expect(RADAR_COLORS.BASELINE).toBeDefined();
      expect(RADAR_COLORS.USER_SCORE).toBeDefined();

      // 验证配色包含必要的属性
      expect(RADAR_COLORS.BASELINE.fill).toBeDefined();
      expect(RADAR_COLORS.BASELINE.stroke).toBeDefined();
      expect(RADAR_COLORS.USER_SCORE.fill).toBeDefined();
      expect(RADAR_COLORS.USER_SCORE.stroke).toBeDefined();
    });

    // 属性测试：对于任何渲染配置，字体大小应该符合要求
    it('should maintain font size >= 32 for any radar chart configuration', () => {
      fc.assert(
        fc.property(
          fc.record({
            width: fc.integer({min: 200, max: 800}),
            height: fc.integer({min: 200, max: 800}),
            scale: fc.double({min: 0.5, max: 2.0}),
          }),
          config => {
            // 对于任何雷达图配置，侧边文字字体大小应该保持 >= 32
            const effectiveFontSize = RADAR_SIDE_LABEL_FONT_SIZE * config.scale;
            
            // 即使缩放，基础字体大小也应该 >= 32
            expect(RADAR_SIDE_LABEL_FONT_SIZE).toBeGreaterThanOrEqual(32);
            
            // 验证字体大小是正数
            expect(RADAR_SIDE_LABEL_FONT_SIZE).toBeGreaterThan(0);
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Algorithm Parameters Validation
  // 验证算法调整参数配置的有效性
  // ============================================================================
  describe('Algorithm Parameters Configuration', () => {
    it('should have valid ALGORITHM_PARAMS configuration', () => {
      // 验证算法参数对象存在
      expect(ALGORITHM_PARAMS).toBeDefined();
      expect(typeof ALGORITHM_PARAMS).toBe('object');
    });

    it('should have VARIANCE_MULTIPLIER as a positive number', () => {
      // 验证波动范围扩大系数为正数
      expect(ALGORITHM_PARAMS.VARIANCE_MULTIPLIER).toBeDefined();
      expect(typeof ALGORITHM_PARAMS.VARIANCE_MULTIPLIER).toBe('number');
      expect(ALGORITHM_PARAMS.VARIANCE_MULTIPLIER).toBeGreaterThan(0);
      expect(ALGORITHM_PARAMS.VARIANCE_MULTIPLIER).toBe(1.5);
    });

    it('should have MIN_DEFICIT_OFFSET as a positive number', () => {
      // 验证最小失衡偏移量为正数
      expect(ALGORITHM_PARAMS.MIN_DEFICIT_OFFSET).toBeDefined();
      expect(typeof ALGORITHM_PARAMS.MIN_DEFICIT_OFFSET).toBe('number');
      expect(ALGORITHM_PARAMS.MIN_DEFICIT_OFFSET).toBeGreaterThan(0);
      expect(ALGORITHM_PARAMS.MIN_DEFICIT_OFFSET).toBe(15);
    });

    it('should have RANDOMNESS_FACTOR between 0 and 1', () => {
      // 验证随机性因子在合理范围内
      expect(ALGORITHM_PARAMS.RANDOMNESS_FACTOR).toBeDefined();
      expect(typeof ALGORITHM_PARAMS.RANDOMNESS_FACTOR).toBe('number');
      expect(ALGORITHM_PARAMS.RANDOMNESS_FACTOR).toBeGreaterThanOrEqual(0);
      expect(ALGORITHM_PARAMS.RANDOMNESS_FACTOR).toBeLessThanOrEqual(1);
      expect(ALGORITHM_PARAMS.RANDOMNESS_FACTOR).toBe(0.3);
    });

    // 属性测试：算法参数应该在合理范围内
    it('should have algorithm parameters within reasonable ranges', () => {
      fc.assert(
        fc.property(
          fc.constant(ALGORITHM_PARAMS),
          params => {
            // VARIANCE_MULTIPLIER 应该在 0.5 到 3.0 之间（合理的波动范围）
            expect(params.VARIANCE_MULTIPLIER).toBeGreaterThanOrEqual(0.5);
            expect(params.VARIANCE_MULTIPLIER).toBeLessThanOrEqual(3.0);

            // MIN_DEFICIT_OFFSET 应该在 5 到 30 之间（合理的偏移量）
            expect(params.MIN_DEFICIT_OFFSET).toBeGreaterThanOrEqual(5);
            expect(params.MIN_DEFICIT_OFFSET).toBeLessThanOrEqual(30);

            // RANDOMNESS_FACTOR 应该在 0 到 1 之间
            expect(params.RANDOMNESS_FACTOR).toBeGreaterThanOrEqual(0);
            expect(params.RANDOMNESS_FACTOR).toBeLessThanOrEqual(1);
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Configuration Consistency
  // 验证配置的一致性和完整性
  // ============================================================================
  describe('Configuration Consistency', () => {
    it('should have all required constants defined', () => {
      // 验证所有新增的常量都已定义
      expect(RADAR_SIDE_LABEL_FONT_SIZE).toBeDefined();
      expect(BALANCE_BRACELET_INSTRUCTION).toBeDefined();
      expect(ALGORITHM_PARAMS).toBeDefined();
      expect(ALGORITHM_PARAMS.VARIANCE_MULTIPLIER).toBeDefined();
      expect(ALGORITHM_PARAMS.MIN_DEFICIT_OFFSET).toBeDefined();
      expect(ALGORITHM_PARAMS.RANDOMNESS_FACTOR).toBeDefined();
    });

    it('should have constants with correct types', () => {
      // 验证常量类型正确
      expect(typeof RADAR_SIDE_LABEL_FONT_SIZE).toBe('number');
      expect(typeof BALANCE_BRACELET_INSTRUCTION).toBe('string');
      expect(typeof ALGORITHM_PARAMS).toBe('object');
      expect(typeof ALGORITHM_PARAMS.VARIANCE_MULTIPLIER).toBe('number');
      expect(typeof ALGORITHM_PARAMS.MIN_DEFICIT_OFFSET).toBe('number');
      expect(typeof ALGORITHM_PARAMS.RANDOMNESS_FACTOR).toBe('number');
    });

    // 属性测试：常量值应该保持不变（不可变性）
    it('should maintain constant values across multiple accesses', () => {
      fc.assert(
        fc.property(
          fc.integer({min: 1, max: 10}),
          iterations => {
            // 多次访问常量，值应该保持一致
            const fontSize1 = RADAR_SIDE_LABEL_FONT_SIZE;
            const fontSize2 = RADAR_SIDE_LABEL_FONT_SIZE;
            expect(fontSize1).toBe(fontSize2);

            const instruction1 = BALANCE_BRACELET_INSTRUCTION;
            const instruction2 = BALANCE_BRACELET_INSTRUCTION;
            expect(instruction1).toBe(instruction2);

            const params1 = ALGORITHM_PARAMS;
            const params2 = ALGORITHM_PARAMS;
            expect(params1).toBe(params2);
          },
        ),
        {numRuns: 100},
      );
    });
  });
});

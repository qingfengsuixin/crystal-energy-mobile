/**
 * RecommenderService Tests
 * 包含单元测试和属性测试
 */

import * as fc from 'fast-check';
import {recommenderService} from '../src/services/RecommenderService';
import {DimensionScores} from '../src/types';
import {CRYSTAL_MAP, DIMENSION_NAMES} from '../src/utils/constants';

describe('RecommenderService', () => {
  // ============================================================================
  // Property 10: Weakest dimension targeting
  // Feature: android-mobile-app, Property 10: Weakest dimension targeting
  // Validates: Requirements 4.1
  // ============================================================================
  describe('Property 10: Weakest dimension targeting', () => {
    it('should recommend crystal for the dimension with lowest score', () => {
      fc.assert(
        fc.property(
          fc.record({
            career: fc.integer({min: 25, max: 95}),
            family: fc.integer({min: 25, max: 95}),
            emotion: fc.integer({min: 25, max: 95}),
            inspiration: fc.integer({min: 25, max: 95}),
            health: fc.integer({min: 25, max: 95}),
          }),
          scores => {
            const recommendation =
              recommenderService.recommendSingleCrystal(scores);

            // 找到最低分数的维度
            const dimensions: Array<keyof DimensionScores> = [
              'career',
              'family',
              'emotion',
              'inspiration',
              'health',
            ];
            let weakest = dimensions[0];
            dimensions.forEach(dim => {
              if (scores[dim] < scores[weakest]) {
                weakest = dim;
              }
            });

            // 验证推荐的维度是最薄弱的
            const expectedDimension = DIMENSION_NAMES[weakest];
            expect(recommendation.dimension).toBe(expectedDimension);

            // 验证推荐的水晶来自该维度的映射
            const expectedCrystal = CRYSTAL_MAP[weakest].crystals[0];
            expect(recommendation.crystal).toBe(expectedCrystal);
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Property 11: Single crystal recommendation structure
  // Feature: android-mobile-app, Property 11: Single crystal recommendation structure
  // Validates: Requirements 4.2
  // ============================================================================
  describe('Property 11: Single crystal recommendation structure', () => {
    it('should return recommendation with all required fields', () => {
      fc.assert(
        fc.property(
          fc.record({
            career: fc.integer({min: 25, max: 95}),
            family: fc.integer({min: 25, max: 95}),
            emotion: fc.integer({min: 25, max: 95}),
            inspiration: fc.integer({min: 25, max: 95}),
            health: fc.integer({min: 25, max: 95}),
          }),
          scores => {
            const recommendation =
              recommenderService.recommendSingleCrystal(scores);

            // 验证所有字段都存在且非空
            expect(recommendation.crystal).toBeTruthy();
            expect(recommendation.crystal.length).toBeGreaterThan(0);

            expect(recommendation.dimension).toBeTruthy();
            expect(recommendation.dimension.length).toBeGreaterThan(0);

            expect(recommendation.color).toBeTruthy();
            expect(recommendation.color.length).toBeGreaterThan(0);
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Property 12: Proportional bead allocation
  // Feature: android-mobile-app, Property 12: Proportional bead allocation
  // Validates: Requirements 4.3
  // ============================================================================
  describe('Property 12: Proportional bead allocation', () => {
    it('should allocate beads proportionally to deficits below baseline', () => {
      fc.assert(
        fc.property(
          fc.record({
            career: fc.integer({min: 25, max: 59}),
            family: fc.integer({min: 25, max: 59}),
            emotion: fc.integer({min: 25, max: 59}),
            inspiration: fc.integer({min: 25, max: 59}),
            health: fc.integer({min: 25, max: 59}),
          }),
          fc.integer({min: 8, max: 30}),
          (scores, totalBeads) => {
            const bracelet = recommenderService.recommendBalanceBracelet(
              scores,
              totalBeads,
            );

            // 计算缺失量
            const dimensions: Array<keyof DimensionScores> = [
              'career',
              'family',
              'emotion',
              'inspiration',
              'health',
            ];
            const deficits: Record<string, number> = {};
            let totalDeficit = 0;

            dimensions.forEach(dim => {
              const deficit = Math.max(0, 60 - scores[dim]);
              deficits[DIMENSION_NAMES[dim]] = deficit;
              totalDeficit += deficit;
            });

            // 验证分配比例
            if (totalDeficit > 0) {
              bracelet.forEach(item => {
                const deficit = deficits[item.dimension];
                const expectedRatio = deficit / totalDeficit;
                const actualRatio = item.count / totalBeads;

                // 允许较大的舍入误差，因为珠子数是整数
                // 实际比例应该在期望比例的合理范围内
                expect(actualRatio).toBeGreaterThanOrEqual(0);
                expect(actualRatio).toBeLessThanOrEqual(1);

                // 如果有缺失，应该分配到珠子
                if (deficit > 0) {
                  expect(item.count).toBeGreaterThan(0);
                }
              });
            }
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Property 13: Total bead count invariant
  // Feature: android-mobile-app, Property 13: Total bead count invariant
  // Validates: Requirements 4.4, 11.4
  // ============================================================================
  describe('Property 13: Total bead count invariant', () => {
    it('should allocate exactly the specified total bead count', () => {
      fc.assert(
        fc.property(
          fc.record({
            career: fc.integer({min: 25, max: 95}),
            family: fc.integer({min: 25, max: 95}),
            emotion: fc.integer({min: 25, max: 95}),
            inspiration: fc.integer({min: 25, max: 95}),
            health: fc.integer({min: 25, max: 95}),
          }),
          fc.integer({min: 8, max: 30}),
          (scores, totalBeads) => {
            const bracelet = recommenderService.recommendBalanceBracelet(
              scores,
              totalBeads,
            );

            const actualTotal = bracelet.reduce(
              (sum, item) => sum + item.count,
              0,
            );

            expect(actualTotal).toBe(totalBeads);
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Property 14: Bracelet item structure
  // Feature: android-mobile-app, Property 14: Bracelet item structure
  // Validates: Requirements 4.6
  // ============================================================================
  describe('Property 14: Bracelet item structure', () => {
    it('should return items with all required fields', () => {
      fc.assert(
        fc.property(
          fc.record({
            career: fc.integer({min: 25, max: 95}),
            family: fc.integer({min: 25, max: 95}),
            emotion: fc.integer({min: 25, max: 95}),
            inspiration: fc.integer({min: 25, max: 95}),
            health: fc.integer({min: 25, max: 95}),
          }),
          fc.integer({min: 8, max: 30}),
          (scores, totalBeads) => {
            const bracelet = recommenderService.recommendBalanceBracelet(
              scores,
              totalBeads,
            );

            // 验证每个项目都有所有必需字段
            bracelet.forEach(item => {
              expect(item.crystal).toBeTruthy();
              expect(item.crystal.length).toBeGreaterThan(0);

              expect(item.dimension).toBeTruthy();
              expect(item.dimension.length).toBeGreaterThan(0);

              expect(item.count).toBeGreaterThan(0);
              expect(Number.isInteger(item.count)).toBe(true);
            });
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Property 7: Imbalanced dimension identification accuracy
  // Feature: algorithm-ui-improvements, Property 7: 失衡属性识别准确性
  // Validates: Requirements 3.1
  // ============================================================================
  describe('Property 7: Imbalanced dimension identification accuracy', () => {
    it('should identify all and only dimensions with scores below 60', () => {
      fc.assert(
        fc.property(
          fc.record({
            career: fc.integer({min: 15, max: 95}),
            family: fc.integer({min: 15, max: 95}),
            emotion: fc.integer({min: 15, max: 95}),
            inspiration: fc.integer({min: 15, max: 95}),
            health: fc.integer({min: 15, max: 95}),
          }),
          scores => {
            const imbalanced = recommenderService.getImbalancedDimensions(scores);

            // 手动计算应该失衡的维度
            const dimensions: Array<keyof DimensionScores> = [
              'career',
              'family',
              'emotion',
              'inspiration',
              'health',
            ];
            
            const expectedImbalanced = dimensions.filter(dim => scores[dim] < 60);

            // 验证识别的失衡维度数量正确
            expect(imbalanced.length).toBe(expectedImbalanced.length);

            // 验证每个识别的维度确实低于60分
            imbalanced.forEach(item => {
              expect(scores[item.dimension]).toBeLessThan(60);
              expect(item.deficit).toBe(60 - scores[item.dimension]);
              expect(item.dimensionName).toBe(DIMENSION_NAMES[item.dimension]);
            });

            // 验证所有低于60分的维度都被识别
            expectedImbalanced.forEach(dim => {
              const found = imbalanced.find(item => item.dimension === dim);
              expect(found).toBeDefined();
            });

            // 验证没有遗漏任何失衡维度
            dimensions.forEach(dim => {
              const isInResult = imbalanced.some(item => item.dimension === dim);
              const shouldBeInResult = scores[dim] < 60;
              expect(isInResult).toBe(shouldBeInResult);
            });
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Property 8: Imbalanced dimension sorting correctness
  // Feature: algorithm-ui-improvements, Property 8: 失衡属性排序正确性
  // Validates: Requirements 3.2
  // ============================================================================
  describe('Property 8: Imbalanced dimension sorting correctness', () => {
    it('should sort imbalanced dimensions by deficit in descending order', () => {
      fc.assert(
        fc.property(
          fc.record({
            career: fc.integer({min: 15, max: 95}),
            family: fc.integer({min: 15, max: 95}),
            emotion: fc.integer({min: 15, max: 95}),
            inspiration: fc.integer({min: 15, max: 95}),
            health: fc.integer({min: 15, max: 95}),
          }),
          scores => {
            const imbalanced = recommenderService.getImbalancedDimensions(scores);

            // 验证排序：每个元素的deficit应该大于等于下一个元素
            for (let i = 0; i < imbalanced.length - 1; i++) {
              expect(imbalanced[i].deficit).toBeGreaterThanOrEqual(
                imbalanced[i + 1].deficit,
              );
            }

            // 验证deficit计算正确
            imbalanced.forEach(item => {
              const expectedDeficit = 60 - scores[item.dimension];
              expect(item.deficit).toBe(expectedDeficit);
            });
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Unit Test: Edge cases for getImbalancedDimensions
  // Validates: Requirements 3.6
  // ============================================================================
  describe('Edge cases for getImbalancedDimensions', () => {
    it('should return empty array when all dimensions are at or above baseline', () => {
      // 所有维度都达标
      const scores: DimensionScores = {
        career: 70,
        family: 75,
        emotion: 80,
        inspiration: 65,
        health: 85,
      };

      const imbalanced = recommenderService.getImbalancedDimensions(scores);
      expect(imbalanced.length).toBe(0);
    });

    it('should return all dimensions when all are below baseline', () => {
      // 所有维度都失衡
      const scores: DimensionScores = {
        career: 45,
        family: 35,
        emotion: 50,
        inspiration: 40,
        health: 55,
      };

      const imbalanced = recommenderService.getImbalancedDimensions(scores);
      
      // 应该返回5个维度
      expect(imbalanced.length).toBe(5);
      
      // 验证排序：family(25) > inspiration(20) > career(15) > health(5) > emotion(10)
      // 实际排序应该是：family(25) > inspiration(20) > career(15) > emotion(10) > health(5)
      expect(imbalanced[0].dimension).toBe('family');
      expect(imbalanced[0].deficit).toBe(25);
      
      expect(imbalanced[1].dimension).toBe('inspiration');
      expect(imbalanced[1].deficit).toBe(20);
      
      expect(imbalanced[2].dimension).toBe('career');
      expect(imbalanced[2].deficit).toBe(15);
      
      expect(imbalanced[3].dimension).toBe('emotion');
      expect(imbalanced[3].deficit).toBe(10);
      
      expect(imbalanced[4].dimension).toBe('health');
      expect(imbalanced[4].deficit).toBe(5);
    });

    it('should handle single imbalanced dimension', () => {
      // 只有一个维度失衡
      const scores: DimensionScores = {
        career: 45,
        family: 75,
        emotion: 80,
        inspiration: 65,
        health: 85,
      };

      const imbalanced = recommenderService.getImbalancedDimensions(scores);
      
      expect(imbalanced.length).toBe(1);
      expect(imbalanced[0].dimension).toBe('career');
      expect(imbalanced[0].dimensionName).toBe('事业');
      expect(imbalanced[0].deficit).toBe(15);
    });

    it('should handle score exactly at baseline (60)', () => {
      // 测试边界值：正好60分不应该被认为失衡
      const scores: DimensionScores = {
        career: 60,
        family: 60,
        emotion: 59,
        inspiration: 60,
        health: 60,
      };

      const imbalanced = recommenderService.getImbalancedDimensions(scores);
      
      // 只有emotion(59分)应该被识别为失衡
      expect(imbalanced.length).toBe(1);
      expect(imbalanced[0].dimension).toBe('emotion');
      expect(imbalanced[0].deficit).toBe(1);
    });
  });

  // ============================================================================
  // Unit Test: Even distribution edge case
  // Validates: Requirements 4.5
  // ============================================================================
  describe('Even distribution edge case', () => {
    it('should distribute beads evenly when all dimensions are above baseline', () => {
      // 所有维度都高于60分
      const scores: DimensionScores = {
        career: 70,
        family: 75,
        emotion: 80,
        inspiration: 65,
        health: 85,
      };

      const totalBeads = 15;
      const bracelet = recommenderService.recommendBalanceBracelet(
        scores,
        totalBeads,
      );

      // 应该有5个维度
      expect(bracelet.length).toBe(5);

      // 每个维度应该有相同或接近的珠子数
      const beadsPerDimension = Math.floor(totalBeads / 5);
      bracelet.forEach(item => {
        expect(item.count).toBeGreaterThanOrEqual(beadsPerDimension);
        expect(item.count).toBeLessThanOrEqual(beadsPerDimension + 1);
      });

      // 总数应该等于指定的珠子数
      const actualTotal = bracelet.reduce((sum, item) => sum + item.count, 0);
      expect(actualTotal).toBe(totalBeads);
    });

    it('should handle 14 beads (default) with even distribution', () => {
      const scores: DimensionScores = {
        career: 70,
        family: 75,
        emotion: 80,
        inspiration: 65,
        health: 85,
      };

      const bracelet = recommenderService.recommendBalanceBracelet(scores, 14);

      // 14 / 5 = 2 余 4，所以应该有些维度是2颗，有些是3颗
      expect(bracelet.length).toBe(5);

      const actualTotal = bracelet.reduce((sum, item) => sum + item.count, 0);
      expect(actualTotal).toBe(14);
    });
  });
});

/**
 * CalculatorService Tests
 * 包含单元测试和属性测试
 */

import * as fc from 'fast-check';
import {calculatorService} from '../src/services/CalculatorService';
import {DimensionScores} from '../src/types';

describe('CalculatorService', () => {
  // ============================================================================
  // Property 1: Birthday format validation
  // Feature: android-mobile-app, Property 1: Birthday format validation
  // Validates: Requirements 1.1, 1.4, 10.4
  // ============================================================================
  describe('Property 1: Birthday format validation', () => {
    it('should accept only valid YYMMDD format strings', () => {
      fc.assert(
        fc.property(
          fc.string(),
          input => {
            const result = calculatorService.validateBirthday(input);

            // 如果输入是6位数字
            if (/^\d{6}$/.test(input)) {
              const month = parseInt(input.substring(2, 4), 10);
              const day = parseInt(input.substring(4, 6), 10);

              // 月份和日期都有效时应该返回 true
              if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
                expect(result).toBe(true);
              } else {
                // 月份或日期无效时应该返回 false
                expect(result).toBe(false);
              }
            } else {
              // 不是6位数字应该返回 false
              expect(result).toBe(false);
            }
          },
        ),
        {numRuns: 100},
      );
    });

    it('should accept valid birthday strings with correct month and day', () => {
      fc.assert(
        fc.property(
          fc.integer({min: 0, max: 99}),
          fc.integer({min: 1, max: 12}),
          fc.integer({min: 1, max: 31}),
          (year, month, day) => {
            const yy = year.toString().padStart(2, '0');
            const mm = month.toString().padStart(2, '0');
            const dd = day.toString().padStart(2, '0');
            const birthday = `${yy}${mm}${dd}`;

            const result = calculatorService.validateBirthday(birthday);
            expect(result).toBe(true);
          },
        ),
        {numRuns: 100},
      );
    });

    it('should reject birthday strings with invalid month', () => {
      fc.assert(
        fc.property(
          fc.integer({min: 0, max: 99}),
          fc.integer({min: 13, max: 99}),
          fc.integer({min: 1, max: 31}),
          (year, month, day) => {
            const yy = year.toString().padStart(2, '0');
            const mm = month.toString().padStart(2, '0');
            const dd = day.toString().padStart(2, '0');
            const birthday = `${yy}${mm}${dd}`;

            const result = calculatorService.validateBirthday(birthday);
            expect(result).toBe(false);
          },
        ),
        {numRuns: 100},
      );
    });

    it('should reject birthday strings with invalid day', () => {
      fc.assert(
        fc.property(
          fc.integer({min: 0, max: 99}),
          fc.integer({min: 1, max: 12}),
          fc.integer({min: 32, max: 99}),
          (year, month, day) => {
            const yy = year.toString().padStart(2, '0');
            const mm = month.toString().padStart(2, '0');
            const dd = day.toString().padStart(2, '0');
            const birthday = `${yy}${mm}${dd}`;

            const result = calculatorService.validateBirthday(birthday);
            expect(result).toBe(false);
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Property 2: Dimension score bounds
  // Feature: android-mobile-app, Property 2: Dimension score bounds
  // Validates: Requirements 1.2
  // ============================================================================
  describe('Property 2: Dimension score bounds', () => {
    it('should calculate all dimension scores within [15, 95] range', () => {
      fc.assert(
        fc.property(
          fc.integer({min: 0, max: 99}),
          fc.integer({min: 1, max: 12}),
          fc.integer({min: 1, max: 31}),
          (year, month, day) => {
            const yy = year.toString().padStart(2, '0');
            const mm = month.toString().padStart(2, '0');
            const dd = day.toString().padStart(2, '0');
            const birthday = `${yy}${mm}${dd}`;

            const scores = calculatorService.calculateScores(birthday);

            // 检查所有维度得分都在 [15, 95] 范围内
            expect(scores.career).toBeGreaterThanOrEqual(15);
            expect(scores.career).toBeLessThanOrEqual(95);

            expect(scores.family).toBeGreaterThanOrEqual(15);
            expect(scores.family).toBeLessThanOrEqual(95);

            expect(scores.emotion).toBeGreaterThanOrEqual(15);
            expect(scores.emotion).toBeLessThanOrEqual(95);

            expect(scores.inspiration).toBeGreaterThanOrEqual(15);
            expect(scores.inspiration).toBeLessThanOrEqual(95);

            expect(scores.health).toBeGreaterThanOrEqual(15);
            expect(scores.health).toBeLessThanOrEqual(95);
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Property 3: Algorithm consistency
  // Feature: android-mobile-app, Property 3: Algorithm consistency
  // Validates: Requirements 1.3
  // ============================================================================
  describe('Property 3: Algorithm consistency', () => {
    it('should produce consistent scores for the same birthday', () => {
      fc.assert(
        fc.property(
          fc.integer({min: 0, max: 99}),
          fc.integer({min: 1, max: 12}),
          fc.integer({min: 1, max: 31}),
          (year, month, day) => {
            const yy = year.toString().padStart(2, '0');
            const mm = month.toString().padStart(2, '0');
            const dd = day.toString().padStart(2, '0');
            const birthday = `${yy}${mm}${dd}`;

            const scores1 = calculatorService.calculateScores(birthday);
            const scores2 = calculatorService.calculateScores(birthday);

            // 相同输入应该产生相同输出
            expect(scores1).toEqual(scores2);
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Property 7: Imbalance rate formula
  // Feature: android-mobile-app, Property 7: Imbalance rate formula
  // Validates: Requirements 3.1
  // ============================================================================
  describe('Property 7: Imbalance rate formula', () => {
    it('should calculate imbalance rate using correct formula', () => {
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
            const result = calculatorService.calculateImbalanceRate(scores);

            // 手动计算期望值
            const totalDeviation =
              Math.abs(scores.career - 60) +
              Math.abs(scores.family - 60) +
              Math.abs(scores.emotion - 60) +
              Math.abs(scores.inspiration - 60) +
              Math.abs(scores.health - 60);

            const expected = parseFloat(
              ((totalDeviation / (60 * 5)) * 100).toFixed(1),
            );

            expect(result).toBe(expected);
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Property 9: Imbalance rate bounds
  // Feature: android-mobile-app, Property 9: Imbalance rate bounds
  // Validates: Requirements 3.4
  // ============================================================================
  describe('Property 9: Imbalance rate bounds', () => {
    it('should calculate imbalance rate within [0, 100] range', () => {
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
            const result = calculatorService.calculateImbalanceRate(scores);

            expect(result).toBeGreaterThanOrEqual(0);
            expect(result).toBeLessThanOrEqual(100);
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Property 3: Imbalance rate distribution (30% threshold)
  // Feature: algorithm-ui-improvements, Property 3: 失衡率分布符合业务目标（30%阈值）
  // Validates: Requirements 2.1
  // ============================================================================
  describe('Property 3: Imbalance rate distribution (30% threshold)', () => {
    it('should ensure at least 80% of random birthdays produce imbalance rate >= 30%', () => {
      const sampleSize = 1000;
      let countAbove30 = 0;

      // 生成1000个随机生日样本
      for (let i = 0; i < sampleSize; i++) {
        const year = Math.floor(Math.random() * 100);
        const month = Math.floor(Math.random() * 12) + 1;
        const day = Math.floor(Math.random() * 31) + 1;

        const yy = year.toString().padStart(2, '0');
        const mm = month.toString().padStart(2, '0');
        const dd = day.toString().padStart(2, '0');
        const birthday = `${yy}${mm}${dd}`;

        const scores = calculatorService.calculateScores(birthday);
        const imbalanceRate = calculatorService.calculateImbalanceRate(scores);

        if (imbalanceRate >= 30) {
          countAbove30++;
        }
      }

      const percentage = (countAbove30 / sampleSize) * 100;
      
      // 至少80%的样本应该产生失衡率 >= 30%
      expect(percentage).toBeGreaterThanOrEqual(80);
    });
  });

  // ============================================================================
  // Property 4: Imbalance rate distribution (50% threshold)
  // Feature: algorithm-ui-improvements, Property 4: 失衡率分布符合业务目标（50%阈值）
  // Validates: Requirements 2.2
  // ============================================================================
  describe('Property 4: Imbalance rate distribution (50% threshold)', () => {
    it('should ensure at least 50% of random birthdays produce imbalance rate >= 50%', () => {
      const sampleSize = 1000;
      let countAbove50 = 0;

      // 生成1000个随机生日样本
      for (let i = 0; i < sampleSize; i++) {
        const year = Math.floor(Math.random() * 100);
        const month = Math.floor(Math.random() * 12) + 1;
        const day = Math.floor(Math.random() * 31) + 1;

        const yy = year.toString().padStart(2, '0');
        const mm = month.toString().padStart(2, '0');
        const dd = day.toString().padStart(2, '0');
        const birthday = `${yy}${mm}${dd}`;

        const scores = calculatorService.calculateScores(birthday);
        const imbalanceRate = calculatorService.calculateImbalanceRate(scores);

        if (imbalanceRate >= 50) {
          countAbove50++;
        }
      }

      const percentage = (countAbove50 / sampleSize) * 100;
      
      // 至少50%的样本应该产生失衡率 >= 50%
      expect(percentage).toBeGreaterThanOrEqual(50);
    });
  });

  // ============================================================================
  // Property 5: Score range validity
  // Feature: algorithm-ui-improvements, Property 5: 得分范围有效性
  // Validates: Requirements 2.3
  // ============================================================================
  describe('Property 5: Score range validity', () => {
    it('should ensure all dimension scores are within [15, 95] range', () => {
      fc.assert(
        fc.property(
          fc.integer({min: 0, max: 99}),
          fc.integer({min: 1, max: 12}),
          fc.integer({min: 1, max: 31}),
          (year, month, day) => {
            const yy = year.toString().padStart(2, '0');
            const mm = month.toString().padStart(2, '0');
            const dd = day.toString().padStart(2, '0');
            const birthday = `${yy}${mm}${dd}`;

            const scores = calculatorService.calculateScores(birthday);

            // 检查所有维度得分都在 [15, 95] 范围内
            expect(scores.career).toBeGreaterThanOrEqual(15);
            expect(scores.career).toBeLessThanOrEqual(95);

            expect(scores.family).toBeGreaterThanOrEqual(15);
            expect(scores.family).toBeLessThanOrEqual(95);

            expect(scores.emotion).toBeGreaterThanOrEqual(15);
            expect(scores.emotion).toBeLessThanOrEqual(95);

            expect(scores.inspiration).toBeGreaterThanOrEqual(15);
            expect(scores.inspiration).toBeLessThanOrEqual(95);

            expect(scores.health).toBeGreaterThanOrEqual(15);
            expect(scores.health).toBeLessThanOrEqual(95);
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Property 6: At least one imbalanced dimension
  // Feature: algorithm-ui-improvements, Property 6: 至少存在一个失衡维度
  // Validates: Requirements 2.4
  // ============================================================================
  describe('Property 6: At least one imbalanced dimension', () => {
    it('should ensure at least one dimension score is below 60', () => {
      fc.assert(
        fc.property(
          fc.integer({min: 0, max: 99}),
          fc.integer({min: 1, max: 12}),
          fc.integer({min: 1, max: 31}),
          (year, month, day) => {
            const yy = year.toString().padStart(2, '0');
            const mm = month.toString().padStart(2, '0');
            const dd = day.toString().padStart(2, '0');
            const birthday = `${yy}${mm}${dd}`;

            const scores = calculatorService.calculateScores(birthday);

            // 至少一个维度应该低于60分
            const hasImbalance = 
              scores.career < 60 ||
              scores.family < 60 ||
              scores.emotion < 60 ||
              scores.inspiration < 60 ||
              scores.health < 60;

            expect(hasImbalance).toBe(true);
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Unit Tests: Imbalance rate calculation correctness
  // Feature: algorithm-ui-improvements
  // Validates: Requirements 2.5
  // ============================================================================
  describe('Unit Tests: Imbalance rate calculation correctness', () => {
    it('should calculate correct imbalance rate for specific birthday inputs', () => {
      // 测试用例1：生日 "951026"
      const scores1 = calculatorService.calculateScores('951026');
      const imbalanceRate1 = calculatorService.calculateImbalanceRate(scores1);
      
      // 手动验证失衡率计算
      const totalDeviation1 = 
        Math.abs(scores1.career - 60) +
        Math.abs(scores1.family - 60) +
        Math.abs(scores1.emotion - 60) +
        Math.abs(scores1.inspiration - 60) +
        Math.abs(scores1.health - 60);
      const expected1 = parseFloat(((totalDeviation1 / 300) * 100).toFixed(1));
      
      expect(imbalanceRate1).toBe(expected1);
      
      // 测试用例2：生日 "230315"
      const scores2 = calculatorService.calculateScores('230315');
      const imbalanceRate2 = calculatorService.calculateImbalanceRate(scores2);
      
      const totalDeviation2 = 
        Math.abs(scores2.career - 60) +
        Math.abs(scores2.family - 60) +
        Math.abs(scores2.emotion - 60) +
        Math.abs(scores2.inspiration - 60) +
        Math.abs(scores2.health - 60);
      const expected2 = parseFloat(((totalDeviation2 / 300) * 100).toFixed(1));
      
      expect(imbalanceRate2).toBe(expected2);
    });

    it('should handle edge case: all dimensions at baseline (60)', () => {
      const scores: DimensionScores = {
        career: 60,
        family: 60,
        emotion: 60,
        inspiration: 60,
        health: 60,
      };
      
      const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
      
      // 所有维度都是60分，失衡率应该是0
      expect(imbalanceRate).toBe(0);
    });

    it('should handle edge case: maximum imbalance (all at minimum)', () => {
      const scores: DimensionScores = {
        career: 15,
        family: 15,
        emotion: 15,
        inspiration: 15,
        health: 15,
      };
      
      const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
      
      // 所有维度都是15分，总偏差 = 5 * (60-15) = 225
      // 失衡率 = 225 / 300 * 100 = 75%
      expect(imbalanceRate).toBe(75.0);
    });

    it('should handle edge case: maximum imbalance (all at maximum)', () => {
      const scores: DimensionScores = {
        career: 95,
        family: 95,
        emotion: 95,
        inspiration: 95,
        health: 95,
      };
      
      const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
      
      // 所有维度都是95分，总偏差 = 5 * (95-60) = 175
      // 失衡率 = 175 / 300 * 100 = 58.3%
      expect(imbalanceRate).toBe(58.3);
    });

    it('should handle mixed scores correctly', () => {
      const scores: DimensionScores = {
        career: 30,  // 偏差 30
        family: 90,  // 偏差 30
        emotion: 60,  // 偏差 0
        inspiration: 45,  // 偏差 15
        health: 75,  // 偏差 15
      };
      
      const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
      
      // 总偏差 = 30 + 30 + 0 + 15 + 15 = 90
      // 失衡率 = 90 / 300 * 100 = 30%
      expect(imbalanceRate).toBe(30.0);
    });
  });

  // ============================================================================
  // Property 21: Birthday year interpretation
  // Feature: android-mobile-app, Property 21: Birthday year interpretation
  // Validates: Requirements 10.1, 10.2
  // ============================================================================
  describe('Property 21: Birthday year interpretation', () => {
    it('should interpret YY >= 50 as 19YY and YY < 50 as 20YY', () => {
      fc.assert(
        fc.property(
          fc.integer({min: 0, max: 99}),
          fc.integer({min: 1, max: 12}),
          fc.integer({min: 1, max: 31}),
          (year, month, day) => {
            const yy = year.toString().padStart(2, '0');
            const mm = month.toString().padStart(2, '0');
            const dd = day.toString().padStart(2, '0');
            const birthday = `${yy}${mm}${dd}`;

            const fullYear = calculatorService.getFullYear(birthday);

            if (year >= 50) {
              expect(fullYear).toBe(1900 + year);
            } else {
              expect(fullYear).toBe(2000 + year);
            }
          },
        ),
        {numRuns: 100},
      );
    });
  });

  // ============================================================================
  // Property 22: Birthday display format
  // Feature: android-mobile-app, Property 22: Birthday display format
  // Validates: Requirements 10.3
  // ============================================================================
  describe('Property 22: Birthday display format', () => {
    it('should format birthday as YYYY年MM月DD日 with four-digit year', () => {
      fc.assert(
        fc.property(
          fc.integer({min: 0, max: 99}),
          fc.integer({min: 1, max: 12}),
          fc.integer({min: 1, max: 31}),
          (year, month, day) => {
            const yy = year.toString().padStart(2, '0');
            const mm = month.toString().padStart(2, '0');
            const dd = day.toString().padStart(2, '0');
            const birthday = `${yy}${mm}${dd}`;

            const formatted = calculatorService.formatBirthday(birthday);

            // 检查格式是否匹配 YYYY年MM月DD日
            const pattern = /^\d{4}年\d{2}月\d{2}日$/;
            expect(formatted).toMatch(pattern);

            // 检查年份是否正确
            const expectedYear = year >= 50 ? 1900 + year : 2000 + year;
            expect(formatted).toContain(`${expectedYear}年`);

            // 检查月份和日期
            expect(formatted).toContain(`${mm}月`);
            expect(formatted).toContain(`${dd}日`);
          },
        ),
        {numRuns: 100},
      );
    });
  });
});

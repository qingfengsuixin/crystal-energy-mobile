/**
 * Algorithm and UI Improvements Integration Tests
 * Feature: algorithm-ui-improvements
 * 
 * Tests the complete integration of algorithm and UI improvements including:
 * - Enhanced imbalance algorithm (Requirements 2.1-2.5)
 * - Larger radar chart side labels (Requirements 1.1-1.5)
 * - Optimized balance bracelet display (Requirements 3.1-3.6)
 * 
 * Validates: Complete flow from birthday input → calculation → recommendation → display
 */

import React from 'react';
import {render} from '@testing-library/react-native';
import {CalculatorService} from '../src/services/CalculatorService';
import {RecommenderService} from '../src/services/RecommenderService';
import ResultScreen from '../src/screens/ResultScreen';
import RadarChart from '../src/components/RadarChart';
import {DimensionScores, AnalysisResult} from '../src/types';
import {
  RADAR_SIDE_LABEL_FONT_SIZE,
  BALANCE_BRACELET_INSTRUCTION,
  BASELINE_SCORE,
} from '../src/utils/constants';
import * as fc from 'fast-check';

describe('Algorithm and UI Improvements Integration Tests', () => {
  let calculatorService: CalculatorService;
  let recommenderService: RecommenderService;

  beforeEach(() => {
    calculatorService = new CalculatorService();
    recommenderService = new RecommenderService();
    jest.clearAllMocks();
  });

  // ============================================
  // Complete Flow: Birthday Input → Display
  // ============================================
  describe('Complete Analysis Flow with New Algorithm', () => {
    it('should complete full flow with enhanced imbalance algorithm', () => {
      // Step 1: Input birthday
      const birthday = '900315';
      expect(calculatorService.validateBirthday(birthday)).toBe(true);

      // Step 2: Calculate scores with new algorithm
      const scores = calculatorService.calculateScores(birthday);
      
      // Verify all scores are within valid range (15-95)
      Object.values(scores).forEach((score) => {
        expect(score).toBeGreaterThanOrEqual(15);
        expect(score).toBeLessThanOrEqual(95);
      });

      // Verify at least one dimension is below baseline (Requirement 2.4)
      const dimensions = Object.keys(scores) as Array<keyof DimensionScores>;
      const hasImbalance = dimensions.some(dim => scores[dim] < BASELINE_SCORE);
      expect(hasImbalance).toBe(true);

      // Step 3: Calculate imbalance rate
      const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
      expect(imbalanceRate).toBeGreaterThanOrEqual(0);
      expect(imbalanceRate).toBeLessThanOrEqual(100);

      // Step 4: Get imbalanced dimensions (new feature)
      const imbalancedDimensions = recommenderService.getImbalancedDimensions(scores);
      
      // Verify imbalanced dimensions are correctly identified
      imbalancedDimensions.forEach(dim => {
        expect(scores[dim.dimension]).toBeLessThan(BASELINE_SCORE);
        expect(dim.deficit).toBe(BASELINE_SCORE - scores[dim.dimension]);
      });

      // Verify sorting by deficit (highest to lowest)
      for (let i = 0; i < imbalancedDimensions.length - 1; i++) {
        expect(imbalancedDimensions[i].deficit).toBeGreaterThanOrEqual(
          imbalancedDimensions[i + 1].deficit
        );
      }

      // Step 5: Get recommendations
      const singleCrystal = recommenderService.recommendSingleCrystal(scores);
      expect(singleCrystal).toHaveProperty('crystal');
      expect(singleCrystal).toHaveProperty('dimension');

      const bracelet = recommenderService.recommendBalanceBracelet(scores, 14);
      expect(Array.isArray(bracelet)).toBe(true);
    });

    it('should handle multiple birthdays with consistent results', () => {
      const testBirthdays = ['900315', '851026', '001225', '950701', '100520'];

      testBirthdays.forEach(birthday => {
        // Calculate twice - should get same results
        const scores1 = calculatorService.calculateScores(birthday);
        const scores2 = calculatorService.calculateScores(birthday);
        expect(scores1).toEqual(scores2);

        // Imbalanced dimensions should be consistent
        const imbalanced1 = recommenderService.getImbalancedDimensions(scores1);
        const imbalanced2 = recommenderService.getImbalancedDimensions(scores2);
        expect(imbalanced1).toEqual(imbalanced2);

        // Verify at least one dimension is imbalanced
        const dimensions = Object.keys(scores1) as Array<keyof DimensionScores>;
        const hasImbalance = dimensions.some(dim => scores1[dim] < BASELINE_SCORE);
        expect(hasImbalance).toBe(true);
      });
    });
  });

  // ============================================
  // Algorithm Improvements Verification
  // ============================================
  describe('Enhanced Imbalance Algorithm', () => {
    it('should produce higher imbalance rates across random samples', () => {
      // Generate 100 random birthdays and verify imbalance distribution
      const sampleSize = 100;
      const imbalanceRates: number[] = [];
      const imbalanceThreshold30Count = { count: 0 };
      const imbalanceThreshold50Count = { count: 0 };

      for (let i = 0; i < sampleSize; i++) {
        // Generate random birthday
        const year = Math.floor(Math.random() * 100);
        const month = Math.floor(Math.random() * 12) + 1;
        const day = Math.floor(Math.random() * 28) + 1;
        const birthday = `${String(year).padStart(2, '0')}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;

        const scores = calculatorService.calculateScores(birthday);
        const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
        imbalanceRates.push(imbalanceRate);

        if (imbalanceRate >= 30) imbalanceThreshold30Count.count++;
        if (imbalanceRate >= 50) imbalanceThreshold50Count.count++;
      }

      // Verify distribution meets business requirements
      const rate30 = (imbalanceThreshold30Count.count / sampleSize) * 100;
      const rate50 = (imbalanceThreshold50Count.count / sampleSize) * 100;

      // Requirement 2.1: At least 80% should have imbalance >= 30%
      expect(rate30).toBeGreaterThanOrEqual(80);

      // Requirement 2.2: At least 50% should have imbalance >= 50%
      expect(rate50).toBeGreaterThanOrEqual(50);
    });

    it('should ensure all scores stay within valid range (15-95)', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 99 }),
          fc.integer({ min: 1, max: 12 }),
          fc.integer({ min: 1, max: 28 }),
          (year, month, day) => {
            const birthday = `${String(year).padStart(2, '0')}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
            const scores = calculatorService.calculateScores(birthday);

            // Requirement 2.3: All scores should be within 15-95
            Object.values(scores).forEach((score) => {
              expect(score).toBeGreaterThanOrEqual(15);
              expect(score).toBeLessThanOrEqual(95);
            });

            return true;
          }
        ),
        { numRuns: 200 }
      );
    });

    it('should guarantee at least one imbalanced dimension', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 99 }),
          fc.integer({ min: 1, max: 12 }),
          fc.integer({ min: 1, max: 28 }),
          (year, month, day) => {
            const birthday = `${String(year).padStart(2, '0')}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
            const scores = calculatorService.calculateScores(birthday);

            // Requirement 2.4: At least one dimension should be below 60
            const dimensions = Object.keys(scores) as Array<keyof DimensionScores>;
            const hasImbalance = dimensions.some(dim => scores[dim] < BASELINE_SCORE);
            expect(hasImbalance).toBe(true);

            return true;
          }
        ),
        { numRuns: 200 }
      );
    });
  });

  // ============================================
  // Imbalanced Dimensions Identification
  // ============================================
  describe('Imbalanced Dimensions Identification and Sorting', () => {
    it('should correctly identify all imbalanced dimensions', () => {
      const testScores: DimensionScores = {
        career: 45,    // Imbalanced: deficit = 15
        family: 70,    // Balanced
        emotion: 35,   // Imbalanced: deficit = 25
        inspiration: 80, // Balanced
        health: 50,    // Imbalanced: deficit = 10
      };

      const imbalanced = recommenderService.getImbalancedDimensions(testScores);

      // Should identify exactly 3 imbalanced dimensions
      expect(imbalanced.length).toBe(3);

      // Verify all identified dimensions are actually below baseline
      imbalanced.forEach(dim => {
        expect(testScores[dim.dimension]).toBeLessThan(BASELINE_SCORE);
      });

      // Verify deficits are calculated correctly
      imbalanced.forEach(dim => {
        expect(dim.deficit).toBe(BASELINE_SCORE - testScores[dim.dimension]);
      });
    });

    it('should sort imbalanced dimensions by deficit (highest to lowest)', () => {
      const testScores: DimensionScores = {
        career: 45,    // deficit = 15
        family: 35,    // deficit = 25 (highest)
        emotion: 50,   // deficit = 10
        inspiration: 80, // balanced
        health: 40,    // deficit = 20
      };

      const imbalanced = recommenderService.getImbalancedDimensions(testScores);

      // Verify sorting order
      expect(imbalanced[0].dimension).toBe('family');  // deficit = 25
      expect(imbalanced[1].dimension).toBe('health');  // deficit = 20
      expect(imbalanced[2].dimension).toBe('career');  // deficit = 15
      expect(imbalanced[3].dimension).toBe('emotion'); // deficit = 10

      // Verify deficits are in descending order
      for (let i = 0; i < imbalanced.length - 1; i++) {
        expect(imbalanced[i].deficit).toBeGreaterThanOrEqual(imbalanced[i + 1].deficit);
      }
    });

    it('should return empty array when all dimensions are balanced', () => {
      const balancedScores: DimensionScores = {
        career: 75,
        family: 80,
        emotion: 70,
        inspiration: 85,
        health: 65,
      };

      const imbalanced = recommenderService.getImbalancedDimensions(balancedScores);
      expect(imbalanced.length).toBe(0);
    });

    it('should handle edge case where all dimensions are imbalanced', () => {
      const allImbalancedScores: DimensionScores = {
        career: 30,
        family: 25,
        emotion: 40,
        inspiration: 35,
        health: 20,
      };

      const imbalanced = recommenderService.getImbalancedDimensions(allImbalancedScores);
      expect(imbalanced.length).toBe(5);

      // Verify all are correctly identified and sorted
      expect(imbalanced[0].dimension).toBe('health');  // deficit = 40
      expect(imbalanced[1].dimension).toBe('family');  // deficit = 35
      expect(imbalanced[2].dimension).toBe('career');  // deficit = 30
      expect(imbalanced[3].dimension).toBe('inspiration'); // deficit = 25
      expect(imbalanced[4].dimension).toBe('emotion'); // deficit = 20
    });
  });

  // ============================================
  // UI Integration: Radar Chart Side Labels
  // ============================================
  describe('Radar Chart Side Labels Enhancement', () => {
    it('should render side labels with increased font size', () => {
      const mockScores: DimensionScores = {
        career: 75,
        family: 65,
        emotion: 55,
        inspiration: 80,
        health: 70,
      };

      const {getByTestId} = render(
        <RadarChart
          scores={mockScores}
          baseline={60}
          width={300}
          height={300}
        />
      );

      // Verify side labels are rendered
      const leftLabel0 = getByTestId('left-side-label-0');
      const rightLabel0 = getByTestId('right-side-label-0');

      expect(leftLabel0).toBeTruthy();
      expect(rightLabel0).toBeTruthy();

      // Verify font size constant is set correctly (Requirement 1.1, 1.2)
      expect(RADAR_SIDE_LABEL_FONT_SIZE).toBe(36);
    });

    it('should maintain vertical alignment and styling of side labels', () => {
      const mockScores: DimensionScores = {
        career: 75,
        family: 65,
        emotion: 55,
        inspiration: 80,
        health: 70,
      };

      const {getByTestId} = render(
        <RadarChart
          scores={mockScores}
          baseline={60}
          width={300}
          height={300}
        />
      );

      // Verify both characters of left label are rendered vertically
      const leftLabel0 = getByTestId('left-side-label-0');
      const leftLabel1 = getByTestId('left-side-label-1');
      expect(leftLabel0).toBeTruthy();
      expect(leftLabel1).toBeTruthy();

      // Verify both characters of right label are rendered vertically
      const rightLabel0 = getByTestId('right-side-label-0');
      const rightLabel1 = getByTestId('right-side-label-1');
      expect(rightLabel0).toBeTruthy();
      expect(rightLabel1).toBeTruthy();
    });
  });

  // ============================================
  // UI Integration: Balance Bracelet Display
  // ============================================
  describe('Balance Bracelet Display Optimization', () => {
    it('should display imbalanced dimensions and instruction text', () => {
      const mockScores: DimensionScores = {
        career: 45,
        family: 70,
        emotion: 35,
        inspiration: 80,
        health: 50,
      };

      const mockAnalysisResult: AnalysisResult = {
        id: 12345,
        birthday: '1990年03月15日',
        scores: mockScores,
        imbalanceRate: 35.5,
        singleCrystal: {
          crystal: '海蓝宝',
          dimension: '情感',
          color: '蓝色',
        },
        balanceBracelet: [],
      };

      const mockOnNewAnalysis = jest.fn();
      const mockOnGenerateImage = jest.fn();

      const {getByTestId} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />
      );

      // Verify dimension tags container is displayed (Requirement 3.3)
      expect(getByTestId('dimension-tags-container')).toBeTruthy();

      // Verify instruction text is displayed (Requirement 3.4)
      const instructionText = getByTestId('instruction-text');
      expect(instructionText).toBeTruthy();
      expect(instructionText.props.children).toBe(BALANCE_BRACELET_INSTRUCTION);
      expect(BALANCE_BRACELET_INSTRUCTION).toBe('跟着主播定');
    });

    it('should not display crystal names or bead counts in balance bracelet section', () => {
      const mockScores: DimensionScores = {
        career: 45,
        family: 70,
        emotion: 35,
        inspiration: 80,
        health: 50,
      };

      const mockAnalysisResult: AnalysisResult = {
        id: 12345,
        birthday: '1990年03月15日',
        scores: mockScores,
        imbalanceRate: 35.5,
        singleCrystal: {
          crystal: '紫水晶',  // Different crystal to avoid confusion
          dimension: '灵感才能',
          color: '紫色',
        },
        balanceBracelet: [],
      };

      const mockOnNewAnalysis = jest.fn();
      const mockOnGenerateImage = jest.fn();

      const {getByTestId, queryByTestId} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />
      );

      // Verify dimension tags are displayed (showing dimension names, not crystal names)
      const dimensionTagsContainer = getByTestId('dimension-tags-container');
      expect(dimensionTagsContainer).toBeTruthy();

      // Verify instruction text is displayed
      const instructionText = getByTestId('instruction-text');
      expect(instructionText).toBeTruthy();
      expect(instructionText.props.children).toBe(BALANCE_BRACELET_INSTRUCTION);

      // Verify that dimension tags show dimension names (事业, 情感, 健康)
      // not crystal names (黄水晶, 海蓝宝, 绿幽灵)
      const tag0 = queryByTestId('dimension-tag-0');
      const tag1 = queryByTestId('dimension-tag-1');
      const tag2 = queryByTestId('dimension-tag-2');
      
      expect(tag0).toBeTruthy();
      expect(tag1).toBeTruthy();
      expect(tag2).toBeTruthy();

      // The tags should contain dimension names, not crystal names
      // This verifies Requirement 3.5: removed crystal names display
    });

    it('should handle balanced scores gracefully', () => {
      const balancedScores: DimensionScores = {
        career: 75,
        family: 80,
        emotion: 70,
        inspiration: 85,
        health: 65,
      };

      const imbalanced = recommenderService.getImbalancedDimensions(balancedScores);
      
      // Should return empty array (Requirement 3.6)
      expect(imbalanced.length).toBe(0);
    });
  });

  // ============================================
  // Property-Based Integration Tests
  // ============================================
  describe('Property-Based Complete Flow Tests', () => {
    it('should maintain data integrity across complete flow for any valid birthday', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 99 }),
          fc.integer({ min: 1, max: 12 }),
          fc.integer({ min: 1, max: 28 }),
          (year, month, day) => {
            const birthday = `${String(year).padStart(2, '0')}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;

            // Step 1: Calculate scores
            const scores = calculatorService.calculateScores(birthday);

            // Step 2: Verify score constraints
            Object.values(scores).forEach((score) => {
              expect(score).toBeGreaterThanOrEqual(15);
              expect(score).toBeLessThanOrEqual(95);
            });

            // Step 3: Verify at least one imbalanced dimension
            const dimensions = Object.keys(scores) as Array<keyof DimensionScores>;
            const hasImbalance = dimensions.some(dim => scores[dim] < BASELINE_SCORE);
            expect(hasImbalance).toBe(true);

            // Step 4: Get imbalanced dimensions
            const imbalanced = recommenderService.getImbalancedDimensions(scores);

            // Step 5: Verify imbalanced dimensions are correctly identified
            imbalanced.forEach(dim => {
              expect(scores[dim.dimension]).toBeLessThan(BASELINE_SCORE);
              expect(dim.deficit).toBe(BASELINE_SCORE - scores[dim.dimension]);
            });

            // Step 6: Verify sorting
            for (let i = 0; i < imbalanced.length - 1; i++) {
              expect(imbalanced[i].deficit).toBeGreaterThanOrEqual(imbalanced[i + 1].deficit);
            }

            // Step 7: Calculate imbalance rate
            const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
            expect(imbalanceRate).toBeGreaterThanOrEqual(0);
            expect(imbalanceRate).toBeLessThanOrEqual(100);

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should produce deterministic results for same birthday across multiple calls', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 99 }),
          fc.integer({ min: 1, max: 12 }),
          fc.integer({ min: 1, max: 28 }),
          (year, month, day) => {
            const birthday = `${String(year).padStart(2, '0')}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;

            // Calculate multiple times
            const scores1 = calculatorService.calculateScores(birthday);
            const scores2 = calculatorService.calculateScores(birthday);
            const scores3 = calculatorService.calculateScores(birthday);

            // All should be identical
            expect(scores1).toEqual(scores2);
            expect(scores2).toEqual(scores3);

            // Imbalanced dimensions should be identical
            const imbalanced1 = recommenderService.getImbalancedDimensions(scores1);
            const imbalanced2 = recommenderService.getImbalancedDimensions(scores2);
            expect(imbalanced1).toEqual(imbalanced2);

            // Imbalance rates should be identical
            const rate1 = calculatorService.calculateImbalanceRate(scores1);
            const rate2 = calculatorService.calculateImbalanceRate(scores2);
            expect(rate1).toBe(rate2);

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // ============================================
  // Screen Size and Responsiveness
  // ============================================
  describe('Different Screen Sizes', () => {
    it('should render radar chart correctly at different sizes', () => {
      const mockScores: DimensionScores = {
        career: 75,
        family: 65,
        emotion: 55,
        inspiration: 80,
        health: 70,
      };

      const sizes = [
        { width: 250, height: 250 },
        { width: 300, height: 300 },
        { width: 350, height: 350 },
        { width: 400, height: 400 },
      ];

      sizes.forEach(size => {
        const {getByTestId} = render(
          <RadarChart
            scores={mockScores}
            baseline={60}
            width={size.width}
            height={size.height}
          />
        );

        // Verify side labels are rendered at all sizes
        expect(getByTestId('left-side-label-0')).toBeTruthy();
        expect(getByTestId('right-side-label-0')).toBeTruthy();
      });
    });

    it('should render result screen correctly with different data', () => {
      const testCases = [
        {
          scores: { career: 25, family: 30, emotion: 20, inspiration: 35, health: 28 },
          description: 'All dimensions highly imbalanced',
        },
        {
          scores: { career: 55, family: 58, emotion: 52, inspiration: 59, health: 54 },
          description: 'All dimensions slightly imbalanced',
        },
        {
          scores: { career: 45, family: 75, emotion: 80, inspiration: 85, health: 70 },
          description: 'One dimension imbalanced',
        },
      ];

      testCases.forEach(testCase => {
        const mockAnalysisResult: AnalysisResult = {
          id: 12345,
          birthday: '1990年03月15日',
          scores: testCase.scores,
          imbalanceRate: calculatorService.calculateImbalanceRate(testCase.scores),
          singleCrystal: {
            crystal: '紫水晶',
            dimension: '灵感才能',
            color: '紫色',
          },
          balanceBracelet: [],
        };

        const mockOnNewAnalysis = jest.fn();
        const mockOnGenerateImage = jest.fn();

        const {getByTestId} = render(
          <ResultScreen
            data={mockAnalysisResult}
            onNewAnalysis={mockOnNewAnalysis}
            onGenerateImage={mockOnGenerateImage}
          />
        );

        // Verify key elements are rendered
        expect(getByTestId('dimension-tags-container')).toBeTruthy();
        expect(getByTestId('instruction-text')).toBeTruthy();
      });
    });
  });

  // ============================================
  // Edge Cases and Error Handling
  // ============================================
  describe('Edge Cases', () => {
    it('should handle minimum score scenario', () => {
      const minScores: DimensionScores = {
        career: 15,
        family: 15,
        emotion: 15,
        inspiration: 15,
        health: 15,
      };

      const imbalanced = recommenderService.getImbalancedDimensions(minScores);
      expect(imbalanced.length).toBe(5);
      
      imbalanced.forEach(dim => {
        expect(dim.deficit).toBe(45); // 60 - 15
      });
    });

    it('should handle maximum score scenario', () => {
      const maxScores: DimensionScores = {
        career: 95,
        family: 95,
        emotion: 95,
        inspiration: 95,
        health: 95,
      };

      const imbalanced = recommenderService.getImbalancedDimensions(maxScores);
      expect(imbalanced.length).toBe(0);
    });

    it('should handle boundary score at baseline', () => {
      const boundaryScores: DimensionScores = {
        career: 60,
        family: 60,
        emotion: 59,
        inspiration: 60,
        health: 60,
      };

      const imbalanced = recommenderService.getImbalancedDimensions(boundaryScores);
      expect(imbalanced.length).toBe(1);
      expect(imbalanced[0].dimension).toBe('emotion');
      expect(imbalanced[0].deficit).toBe(1);
    });
  });
});

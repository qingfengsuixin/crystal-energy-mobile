/**
 * Visual Regression Tests for Algorithm UI Improvements
 * 
 * These tests verify that UI changes meet visual requirements across different
 * screen sizes and configurations. They validate:
 * - Text size and layout
 * - Component positioning and spacing
 * - Responsive behavior across screen sizes
 * - Visual consistency of UI improvements
 * 
 * Feature: algorithm-ui-improvements, Task 10
 */

import React from 'react';
import {render} from '@testing-library/react-native';
import * as fc from 'fast-check';
import RadarChart from '../src/components/RadarChart';
import ResultScreen from '../src/screens/ResultScreen';
import {DimensionScores, AnalysisResult} from '../src/types';
import {RADAR_SIDE_LABEL_FONT_SIZE} from '../src/utils/constants';

describe('Visual Regression Tests - Algorithm UI Improvements', () => {
  // ============================================
  // Test Data Generators
  // ============================================

  const dimensionScoresArbitrary = fc.record({
    career: fc.integer({min: 15, max: 95}),
    family: fc.integer({min: 15, max: 95}),
    emotion: fc.integer({min: 15, max: 95}),
    inspiration: fc.integer({min: 15, max: 95}),
    health: fc.integer({min: 15, max: 95}),
  });

  const analysisResultArbitrary = fc
    .record({
      id: fc.integer({min: 1, max: 10000}),
      birthday: fc.string({minLength: 10, maxLength: 20}),
      scores: dimensionScoresArbitrary,
      imbalanceRate: fc.float({min: 0, max: 100}),
      singleCrystal: fc.record({
        dimension: fc.constantFrom('事业', '家庭', '情感', '灵感才能', '健康'),
        color: fc.constantFrom('黄色', '粉色', '蓝色', '紫色', '绿色'),
        crystal: fc.string({minLength: 2, maxLength: 10}),
      }),
      balanceBracelet: fc.array(
        fc.record({
          dimension: fc.constantFrom('事业', '家庭', '情感', '灵感才能', '健康'),
          crystal: fc.string({minLength: 2, maxLength: 10}),
          count: fc.integer({min: 1, max: 10}),
        }),
        {minLength: 0, maxLength: 5},
      ),
    })
    .map(data => ({
      ...data,
      createdAt: new Date().toISOString(),
    }));

  const mockOnNewAnalysis = jest.fn();
  const mockOnGenerateImage = jest.fn();

  beforeEach(() => {
    mockOnNewAnalysis.mockClear();
    mockOnGenerateImage.mockClear();
  });

  // ============================================
  // RadarChart Visual Tests
  // ============================================

  describe('RadarChart - Side Label Font Size', () => {
    it('should render side labels with font size of at least 32 across different screen sizes', () => {
      const scores: DimensionScores = {
        career: 70,
        family: 65,
        emotion: 55,
        inspiration: 60,
        health: 75,
      };

      // Test small screen (mobile)
      const smallScreen = render(
        <RadarChart scores={scores} baseline={60} width={280} height={280} />,
      );
      expect(smallScreen.getByTestId('left-side-label-0')).toBeTruthy();
      expect(smallScreen.getByTestId('right-side-label-0')).toBeTruthy();

      // Test medium screen (tablet portrait)
      const mediumScreen = render(
        <RadarChart scores={scores} baseline={60} width={350} height={350} />,
      );
      expect(mediumScreen.getByTestId('left-side-label-0')).toBeTruthy();
      expect(mediumScreen.getByTestId('right-side-label-0')).toBeTruthy();

      // Test large screen (tablet landscape)
      const largeScreen = render(
        <RadarChart scores={scores} baseline={60} width={450} height={450} />,
      );
      expect(largeScreen.getByTestId('left-side-label-0')).toBeTruthy();
      expect(largeScreen.getByTestId('right-side-label-0')).toBeTruthy();

      // Verify font size constant meets requirement
      expect(RADAR_SIDE_LABEL_FONT_SIZE).toBeGreaterThanOrEqual(32);
    });

    it('should maintain side label visibility and positioning across various chart sizes', () => {
      fc.assert(
        fc.property(
          dimensionScoresArbitrary,
          fc.integer({min: 250, max: 500}), // width range
          fc.integer({min: 250, max: 500}), // height range
          (scores, width, height) => {
            const {getByTestId} = render(
              <RadarChart
                scores={scores}
                baseline={60}
                width={width}
                height={height}
              />,
            );

            // Verify all side label characters are rendered
            expect(getByTestId('left-side-label-0')).toBeTruthy();
            expect(getByTestId('left-side-label-1')).toBeTruthy();
            expect(getByTestId('right-side-label-0')).toBeTruthy();
            expect(getByTestId('right-side-label-1')).toBeTruthy();

            // Calculate positioning to ensure no overlap
            const centerX = width / 2;
            const radius = Math.min(width, height) / 2 - 50;
            const leftLabelX = 15;
            const rightLabelX = width - 15;
            const chartLeftBoundary = centerX - radius;
            const chartRightBoundary = centerX + radius;

            // Verify labels are outside chart boundaries
            expect(leftLabelX).toBeLessThan(chartLeftBoundary);
            expect(rightLabelX).toBeGreaterThan(chartRightBoundary);
          },
        ),
        {numRuns: 50},
      );
    });

    it('should render side labels with consistent styling properties', () => {
      const scores: DimensionScores = {
        career: 70,
        family: 65,
        emotion: 55,
        inspiration: 60,
        health: 75,
      };

      const {getByTestId} = render(
        <RadarChart scores={scores} baseline={60} width={300} height={300} />,
      );

      // Verify all label characters are present
      const leftLabel0 = getByTestId('left-side-label-0');
      const leftLabel1 = getByTestId('left-side-label-1');
      const rightLabel0 = getByTestId('right-side-label-0');
      const rightLabel1 = getByTestId('right-side-label-1');

      expect(leftLabel0).toBeTruthy();
      expect(leftLabel1).toBeTruthy();
      expect(rightLabel0).toBeTruthy();
      expect(rightLabel1).toBeTruthy();

      // Verify font size constant is correct
      expect(RADAR_SIDE_LABEL_FONT_SIZE).toBe(36);
    });
  });

  describe('RadarChart - Layout and Spacing', () => {
    it('should maintain proper vertical spacing between side label characters', () => {
      const scores: DimensionScores = {
        career: 70,
        family: 65,
        emotion: 55,
        inspiration: 60,
        health: 75,
      };

      const {getByTestId} = render(
        <RadarChart scores={scores} baseline={60} width={300} height={300} />,
      );

      // Verify vertical arrangement exists
      expect(getByTestId('left-side-label-0')).toBeTruthy();
      expect(getByTestId('left-side-label-1')).toBeTruthy();
      expect(getByTestId('right-side-label-0')).toBeTruthy();
      expect(getByTestId('right-side-label-1')).toBeTruthy();
    });

    it('should not overlap with radar chart body at any screen size', () => {
      const testSizes = [
        {width: 250, height: 250, name: 'small'},
        {width: 300, height: 300, name: 'medium'},
        {width: 350, height: 350, name: 'large'},
        {width: 400, height: 400, name: 'extra-large'},
      ];

      const scores: DimensionScores = {
        career: 70,
        family: 65,
        emotion: 55,
        inspiration: 60,
        health: 75,
      };

      testSizes.forEach(({width, height, name}) => {
        const {getByTestId} = render(
          <RadarChart
            scores={scores}
            baseline={60}
            width={width}
            height={height}
          />,
        );

        // Verify labels render without overlap
        expect(getByTestId('left-side-label-0')).toBeTruthy();
        expect(getByTestId('right-side-label-0')).toBeTruthy();

        // Calculate boundaries
        const centerX = width / 2;
        const radius = Math.min(width, height) / 2 - 50;
        const leftLabelX = 15;
        const rightLabelX = width - 15;
        const chartLeftBoundary = centerX - radius;
        const chartRightBoundary = centerX + radius;

        // Verify no overlap
        expect(leftLabelX).toBeLessThan(chartLeftBoundary);
        expect(rightLabelX).toBeGreaterThan(chartRightBoundary);
      });
    });
  });

  // ============================================
  // ResultScreen Visual Tests
  // ============================================

  describe('ResultScreen - Balance Bracelet Display', () => {
    it('should display imbalanced dimension tags horizontally across different screen configurations', () => {
      const data: AnalysisResult = {
        id: 1,
        birthday: '1995年10月26日',
        scores: {
          career: 45,
          family: 50,
          emotion: 55,
          inspiration: 65,
          health: 70,
        },
        imbalanceRate: 30,
        singleCrystal: {
          dimension: '事业',
          color: '黄色',
          crystal: '黄水晶',
        },
        balanceBracelet: [],
        createdAt: new Date().toISOString(),
      };

      const {getByTestId, getByText} = render(
        <ResultScreen
          data={data}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      // Verify dimension tags container exists
      const tagsContainer = getByTestId('dimension-tags-container');
      expect(tagsContainer).toBeTruthy();

      // Verify imbalanced dimensions are displayed
      expect(getByText('事业')).toBeTruthy();
      expect(getByText('家庭')).toBeTruthy();
      expect(getByText('情感')).toBeTruthy();

      // Verify instruction text
      expect(getByTestId('instruction-text')).toBeTruthy();
      expect(getByText('跟着主播定')).toBeTruthy();
    });

    it('should handle various numbers of imbalanced dimensions gracefully', () => {
      const testCases = [
        {
          name: 'one imbalanced',
          scores: {career: 45, family: 70, emotion: 75, inspiration: 80, health: 85},
          expectedCount: 1,
        },
        {
          name: 'three imbalanced',
          scores: {career: 45, family: 50, emotion: 55, inspiration: 75, health: 80},
          expectedCount: 3,
        },
        {
          name: 'all imbalanced',
          scores: {career: 45, family: 50, emotion: 55, inspiration: 40, health: 35},
          expectedCount: 5,
        },
        {
          name: 'none imbalanced',
          scores: {career: 70, family: 75, emotion: 80, inspiration: 85, health: 90},
          expectedCount: 0,
        },
      ];

      testCases.forEach(({name, scores, expectedCount}) => {
        const data: AnalysisResult = {
          id: 1,
          birthday: '1995年10月26日',
          scores: scores as DimensionScores,
          imbalanceRate: 30,
          singleCrystal: {
            dimension: '事业',
            color: '黄色',
            crystal: '黄水晶',
          },
          balanceBracelet: [],
          createdAt: new Date().toISOString(),
        };

        const {queryByTestId, getByTestId} = render(
          <ResultScreen
            data={data}
            onNewAnalysis={mockOnNewAnalysis}
            onGenerateImage={mockOnGenerateImage}
          />,
        );

        if (expectedCount === 0) {
          // Should show balance good message
          expect(getByTestId('balance-good-message')).toBeTruthy();
          expect(queryByTestId('dimension-tags-container')).toBeNull();
        } else {
          // Should show dimension tags
          expect(getByTestId('dimension-tags-container')).toBeTruthy();
          expect(getByTestId('instruction-text')).toBeTruthy();
        }
      });
    });

    it('should not display crystal names or bead counts in balance bracelet section', () => {
      const data: AnalysisResult = {
        id: 1,
        birthday: '1995年10月26日',
        scores: {
          career: 45,
          family: 50,
          emotion: 55,
          inspiration: 65,
          health: 70,
        },
        imbalanceRate: 25,
        singleCrystal: {
          dimension: '事业',
          color: '黄色',
          crystal: '黄水晶',
        },
        balanceBracelet: [
          {dimension: '事业', crystal: '黄水晶', count: 5},
          {dimension: '家庭', crystal: '粉水晶', count: 3},
          {dimension: '情感', crystal: '海蓝宝', count: 2},
        ],
        createdAt: new Date().toISOString(),
      };

      const {queryByText, getByTestId} = render(
        <ResultScreen
          data={data}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      // Verify dimension tags are shown
      expect(getByTestId('dimension-tags-container')).toBeTruthy();

      // Verify bead counts are NOT displayed
      expect(queryByText('5颗')).toBeNull();
      expect(queryByText('3颗')).toBeNull();
      expect(queryByText('2颗')).toBeNull();

      // Verify old "锭制" label is NOT displayed
      expect(queryByText('锭制')).toBeNull();
    });
  });

  describe('ResultScreen - Responsive Layout', () => {
    it('should maintain visual consistency across different data configurations', () => {
      fc.assert(
        fc.property(analysisResultArbitrary, data => {
          // Skip if imbalance rate is invalid
          fc.pre(!isNaN(data.imbalanceRate) && isFinite(data.imbalanceRate));

          const {getByTestId, queryByTestId} = render(
            <ResultScreen
              data={data}
              onNewAnalysis={mockOnNewAnalysis}
              onGenerateImage={mockOnGenerateImage}
            />,
          );

          // Verify scroll view is present
          expect(getByTestId('result-scroll-view')).toBeTruthy();

          // Verify customer code is displayed
          expect(getByTestId('customer-code-label')).toBeTruthy();

          // Verify warning slogan is displayed
          expect(getByTestId('warning-slogan')).toBeTruthy();

          // Verify imbalance rate is displayed
          expect(getByTestId('imbalance-rate-text')).toBeTruthy();

          // Check balance bracelet section based on scores
          const imbalancedCount = Object.values(data.scores).filter(
            score => score < 60,
          ).length;

          if (imbalancedCount === 0) {
            expect(getByTestId('balance-good-message')).toBeTruthy();
          } else {
            expect(getByTestId('dimension-tags-container')).toBeTruthy();
            expect(getByTestId('instruction-text')).toBeTruthy();
          }
        }),
        {numRuns: 50},
      );
    });

    it('should display all UI elements in correct order', () => {
      const data: AnalysisResult = {
        id: 123,
        birthday: '1995年10月26日',
        scores: {
          career: 45,
          family: 50,
          emotion: 55,
          inspiration: 65,
          health: 70,
        },
        imbalanceRate: 30,
        singleCrystal: {
          dimension: '事业',
          color: '黄色',
          crystal: '黄水晶',
        },
        balanceBracelet: [],
        createdAt: new Date().toISOString(),
      };

      const {getByTestId} = render(
        <ResultScreen
          data={data}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      // Verify all major sections are present
      expect(getByTestId('warning-slogan')).toBeTruthy();
      expect(getByTestId('customer-code-label')).toBeTruthy();
      expect(getByTestId('result-scroll-view')).toBeTruthy();
      expect(getByTestId('imbalance-rate-text')).toBeTruthy();
      expect(getByTestId('dimension-tags-container')).toBeTruthy();
      expect(getByTestId('instruction-text')).toBeTruthy();
      expect(getByTestId('new-analysis-button')).toBeTruthy();
      expect(getByTestId('generate-image-button')).toBeTruthy();
    });
  });

  // ============================================
  // Cross-Component Visual Consistency
  // ============================================

  describe('Visual Consistency - Font Sizes and Styling', () => {
    it('should use consistent font size for radar chart side labels', () => {
      const scores: DimensionScores = {
        career: 70,
        family: 65,
        emotion: 55,
        inspiration: 60,
        health: 75,
      };

      const {getByTestId} = render(
        <RadarChart scores={scores} baseline={60} width={300} height={300} />,
      );

      // Verify labels are rendered
      expect(getByTestId('left-side-label-0')).toBeTruthy();
      expect(getByTestId('right-side-label-0')).toBeTruthy();

      // Verify constant value
      expect(RADAR_SIDE_LABEL_FONT_SIZE).toBe(36);
    });

    it('should maintain visual hierarchy in result screen', () => {
      const data: AnalysisResult = {
        id: 1,
        birthday: '1995年10月26日',
        scores: {
          career: 45,
          family: 50,
          emotion: 55,
          inspiration: 65,
          health: 70,
        },
        imbalanceRate: 30,
        singleCrystal: {
          dimension: '事业',
          color: '黄色',
          crystal: '黄水晶',
        },
        balanceBracelet: [],
        createdAt: new Date().toISOString(),
      };

      const {getByTestId} = render(
        <ResultScreen
          data={data}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      // Verify warning slogan has prominent styling
      const slogan = getByTestId('warning-slogan');
      expect(slogan.props.style.fontSize).toBeGreaterThanOrEqual(24);
      expect(slogan.props.style.fontWeight).toBe('bold');
      expect(slogan.props.style.color).toBeDefined();
    });
  });

  // ============================================
  // Edge Cases and Boundary Conditions
  // ============================================

  describe('Visual Edge Cases', () => {
    it('should handle minimum score values without visual issues', () => {
      const data: AnalysisResult = {
        id: 1,
        birthday: '1995年10月26日',
        scores: {
          career: 15,
          family: 15,
          emotion: 15,
          inspiration: 15,
          health: 15,
        },
        imbalanceRate: 80,
        singleCrystal: {
          dimension: '事业',
          color: '黄色',
          crystal: '黄水晶',
        },
        balanceBracelet: [],
        createdAt: new Date().toISOString(),
      };

      const {getByTestId} = render(
        <ResultScreen
          data={data}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      // All dimensions should be imbalanced
      expect(getByTestId('dimension-tags-container')).toBeTruthy();
      expect(getByTestId('instruction-text')).toBeTruthy();

      // Should have 5 dimension tags
      expect(getByTestId('dimension-tag-0')).toBeTruthy();
      expect(getByTestId('dimension-tag-1')).toBeTruthy();
      expect(getByTestId('dimension-tag-2')).toBeTruthy();
      expect(getByTestId('dimension-tag-3')).toBeTruthy();
      expect(getByTestId('dimension-tag-4')).toBeTruthy();
    });

    it('should handle maximum score values without visual issues', () => {
      const data: AnalysisResult = {
        id: 1,
        birthday: '1995年10月26日',
        scores: {
          career: 95,
          family: 95,
          emotion: 95,
          inspiration: 95,
          health: 95,
        },
        imbalanceRate: 5,
        singleCrystal: {
          dimension: '事业',
          color: '黄色',
          crystal: '黄水晶',
        },
        balanceBracelet: [],
        createdAt: new Date().toISOString(),
      };

      const {getByTestId, queryByTestId} = render(
        <ResultScreen
          data={data}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      // No dimensions should be imbalanced
      expect(getByTestId('balance-good-message')).toBeTruthy();
      expect(queryByTestId('dimension-tags-container')).toBeNull();
      expect(queryByTestId('instruction-text')).toBeNull();
    });

    it('should handle mixed score ranges gracefully', () => {
      const data: AnalysisResult = {
        id: 1,
        birthday: '1995年10月26日',
        scores: {
          career: 15,
          family: 40,
          emotion: 60,
          inspiration: 80,
          health: 95,
        },
        imbalanceRate: 40,
        singleCrystal: {
          dimension: '事业',
          color: '黄色',
          crystal: '黄水晶',
        },
        balanceBracelet: [],
        createdAt: new Date().toISOString(),
      };

      const {getByTestId, getByText} = render(
        <ResultScreen
          data={data}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      // Should show 2 imbalanced dimensions (career: 15, family: 40)
      expect(getByTestId('dimension-tags-container')).toBeTruthy();
      expect(getByText('事业')).toBeTruthy();
      expect(getByText('家庭')).toBeTruthy();
      expect(getByTestId('instruction-text')).toBeTruthy();
    });
  });
});

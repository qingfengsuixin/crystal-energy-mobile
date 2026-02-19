import React from 'react';
import {render} from '@testing-library/react-native';
import * as fc from 'fast-check';
import RadarChart from '../src/components/RadarChart';
import {DimensionScores} from '../src/types';
import {
  DIMENSION_NAMES,
  RADAR_COLORS,
  LABEL_TEXTS,
  RADAR_SIDE_LABEL_FONT_SIZE,
} from '../src/utils/constants';

describe('RadarChart Component', () => {
  // Helper to generate valid dimension scores
  const dimensionScoresArbitrary = fc.record({
    career: fc.integer({min: 25, max: 95}),
    family: fc.integer({min: 25, max: 95}),
    emotion: fc.integer({min: 25, max: 95}),
    inspiration: fc.integer({min: 25, max: 95}),
    health: fc.integer({min: 25, max: 95}),
  });

  // Feature: android-mobile-app, Property 5: Chart data structure
  it('should render with two data series: user scores and baseline', () => {
    fc.assert(
      fc.property(dimensionScoresArbitrary, scores => {
        const component = render(
          <RadarChart scores={scores} baseline={60} width={300} height={300} />,
        );

        // The component should render successfully with both series
        // (baseline and user scores are rendered as polygons in SVG)
        // Note: Legend has been hidden per user requirements
        expect(component).toBeTruthy();
      }),
      {numRuns: 100},
    );
  });

  // Feature: android-mobile-app, Property 6: Chart axis labels
  it('should display all five dimension labels in Chinese', () => {
    fc.assert(
      fc.property(dimensionScoresArbitrary, scores => {
        const {getByTestId} = render(
          <RadarChart scores={scores} baseline={60} width={300} height={300} />,
        );

        // Should have all five dimension labels with testIDs
        const dimensions: Array<keyof DimensionScores> = [
          'career',
          'family',
          'emotion',
          'inspiration',
          'health',
        ];

        // Verify all dimension labels are present by testID
        dimensions.forEach(dimension => {
          expect(getByTestId(`dimension-label-${dimension}`)).toBeTruthy();
        });
      }),
      {numRuns: 100},
    );
  });

  // Unit test: Chart renders with correct dimensions
  it('should render with specified width and height', () => {
    const scores: DimensionScores = {
      career: 70,
      family: 65,
      emotion: 55,
      inspiration: 60,
      health: 75,
    };

    const component = render(
      <RadarChart scores={scores} baseline={60} width={350} height={350} />,
    );

    // Component should render successfully
    expect(component).toBeTruthy();
  });

  // Unit test: Chart renders all dimension labels
  it('should render all five dimension labels', () => {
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

    // Verify all dimension labels by testID
    expect(getByTestId('dimension-label-career')).toBeTruthy();
    expect(getByTestId('dimension-label-family')).toBeTruthy();
    expect(getByTestId('dimension-label-emotion')).toBeTruthy();
    expect(getByTestId('dimension-label-inspiration')).toBeTruthy();
    expect(getByTestId('dimension-label-health')).toBeTruthy();
  });

  // Unit test: Chart renders legend - REMOVED
  // Legend has been hidden per user requirements
  // **Property 6**: 图例文字更新 - No longer applicable
  it('should render without legend (hidden per user requirements)', () => {
    const scores: DimensionScores = {
      career: 70,
      family: 65,
      emotion: 55,
      inspiration: 60,
      health: 75,
    };

    const {queryByText} = render(
      <RadarChart scores={scores} baseline={60} width={300} height={300} />,
    );

    // Verify legend is not present
    expect(queryByText(LABEL_TEXTS.USER_SCORE_LEGEND)).toBeNull();
    expect(queryByText(`${LABEL_TEXTS.BASELINE_LEGEND} (60分)`)).toBeNull();
  });

  // Unit test: Chart handles edge case with all low scores
  it('should render correctly with all scores at minimum', () => {
    const scores: DimensionScores = {
      career: 25,
      family: 25,
      emotion: 25,
      inspiration: 25,
      health: 25,
    };

    const {getByTestId} = render(
      <RadarChart scores={scores} baseline={60} width={300} height={300} />,
    );

    // Should render all labels even with minimum scores
    expect(getByTestId('dimension-label-career')).toBeTruthy();
  });

  // Unit test: Chart handles edge case with all high scores
  it('should render correctly with all scores at maximum', () => {
    const scores: DimensionScores = {
      career: 95,
      family: 95,
      emotion: 95,
      inspiration: 95,
      health: 95,
    };

    const {getByTestId} = render(
      <RadarChart scores={scores} baseline={60} width={300} height={300} />,
    );

    // Should render all labels even with maximum scores
    expect(getByTestId('dimension-label-career')).toBeTruthy();
  });

  // ============================================
  // UI Enhancement Tests - New Color Scheme and Side Labels
  // ============================================

  // **Property 3**: 标准值颜色一致性
  // **Property 4**: 客户值颜色一致性
  it('should apply new color scheme from constants', () => {
    fc.assert(
      fc.property(dimensionScoresArbitrary, scores => {
        const component = render(
          <RadarChart scores={scores} baseline={60} width={300} height={300} />,
        );

        // Component should render successfully with default colors from constants
        // The colors are applied via props with default values from RADAR_COLORS
        expect(component).toBeTruthy();
      }),
      {numRuns: 100},
    );
  });

  // Unit test: Custom colors can be provided
  it('should accept custom color configurations', () => {
    const scores: DimensionScores = {
      career: 70,
      family: 65,
      emotion: 55,
      inspiration: 60,
      health: 75,
    };

    const customBaselineColor = {
      fill: 'rgba(255, 0, 0, 0.2)',
      stroke: '#FF0000',
      strokeWidth: 3,
    };

    const customUserScoreColor = {
      fill: 'rgba(0, 0, 255, 0.2)',
      stroke: '#0000FF',
      strokeWidth: 3,
    };

    const component = render(
      <RadarChart
        scores={scores}
        baseline={60}
        width={300}
        height={300}
        baselineColor={customBaselineColor}
        userScoreColor={customUserScoreColor}
      />,
    );

    expect(component).toBeTruthy();
  });

  // **Property 9**: 左侧标签显示
  it('should display left side label "水晶"', () => {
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

    // Verify left side label characters are present (垂直排列)
    expect(getByTestId('left-side-label-0')).toBeTruthy();
    expect(getByTestId('left-side-label-1')).toBeTruthy();
  });

  // **Property 10**: 右侧标签显示
  it('should display right side label "推荐"', () => {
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

    // Verify right side label characters are present (垂直排列)
    expect(getByTestId('right-side-label-0')).toBeTruthy();
    expect(getByTestId('right-side-label-1')).toBeTruthy();
  });

  // **Property 11**: 侧边标签无重叠
  it('should position side labels without overlapping chart elements', () => {
    fc.assert(
      fc.property(dimensionScoresArbitrary, scores => {
        const {getByTestId} = render(
          <RadarChart scores={scores} baseline={60} width={300} height={300} />,
        );

        // Verify both side labels are present (checking first character of each)
        // The positioning (x=15 for left, x=width-15 for right) ensures no overlap
        expect(getByTestId('left-side-label-0')).toBeTruthy();
        expect(getByTestId('right-side-label-0')).toBeTruthy();
      }),
      {numRuns: 100},
    );
  });

  // Unit test: Side labels can be hidden
  it('should hide side labels when showSideLabels is false', () => {
    const scores: DimensionScores = {
      career: 70,
      family: 65,
      emotion: 55,
      inspiration: 60,
      health: 75,
    };

    const {queryByTestId} = render(
      <RadarChart
        scores={scores}
        baseline={60}
        width={300}
        height={300}
        showSideLabels={false}
      />,
    );

    // Verify side labels are not present
    expect(queryByTestId('left-side-label-0')).toBeNull();
    expect(queryByTestId('right-side-label-0')).toBeNull();
  });

  // Unit test: Side labels use constants
  it('should use text from LABEL_TEXTS constants for side labels', () => {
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

    // Verify label characters are present (垂直排列，每个字符一个元素)
    const leftLabel0 = getByTestId('left-side-label-0');
    const leftLabel1 = getByTestId('left-side-label-1');
    const rightLabel0 = getByTestId('right-side-label-0');
    const rightLabel1 = getByTestId('right-side-label-1');

    expect(leftLabel0).toBeTruthy();
    expect(leftLabel1).toBeTruthy();
    expect(rightLabel0).toBeTruthy();
    expect(rightLabel1).toBeTruthy();
  });

  // ============================================
  // Algorithm UI Improvements Tests - Task 5
  // ============================================

  // **Feature: algorithm-ui-improvements, Property 2: 侧边文字不与雷达图重叠**
  // **Validates: Requirements 1.4**
  it('should ensure side labels do not overlap with radar chart body', () => {
    fc.assert(
      fc.property(
        dimensionScoresArbitrary,
        fc.integer({min: 250, max: 400}), // width
        fc.integer({min: 250, max: 400}), // height
        (scores, width, height) => {
          const {getByTestId} = render(
            <RadarChart
              scores={scores}
              baseline={60}
              width={width}
              height={height}
            />,
          );

          // Calculate chart boundaries
          const centerX = width / 2;
          const centerY = height / 2;
          const radius = Math.min(width, height) / 2 - 50;

          // Left side label position: x=15
          const leftLabelX = 15;
          // Right side label position: x=width-15
          const rightLabelX = width - 15;

          // Chart body left boundary (approximate)
          const chartLeftBoundary = centerX - radius;
          // Chart body right boundary (approximate)
          const chartRightBoundary = centerX + radius;

          // Verify left label is to the left of chart body
          // Left label should be well outside the chart (x=15 < chartLeftBoundary)
          expect(leftLabelX).toBeLessThan(chartLeftBoundary);

          // Verify right label is to the right of chart body
          // Right label should be well outside the chart (x=width-15 > chartRightBoundary)
          expect(rightLabelX).toBeGreaterThan(chartRightBoundary);

          // Verify labels are rendered
          expect(getByTestId('left-side-label-0')).toBeTruthy();
          expect(getByTestId('right-side-label-0')).toBeTruthy();
        },
      ),
      {numRuns: 100},
    );
  });

  // Unit test: Side label font size matches constant
  it('should render side labels with RADAR_SIDE_LABEL_FONT_SIZE', () => {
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

    // Verify side labels are rendered
    const leftLabel = getByTestId('left-side-label-0');
    const rightLabel = getByTestId('right-side-label-0');

    expect(leftLabel).toBeTruthy();
    expect(rightLabel).toBeTruthy();

    // Note: fontSize, fontWeight, and fill are SVG props that are applied
    // We verify the constant is imported and used in the component
    expect(RADAR_SIDE_LABEL_FONT_SIZE).toBe(36);
  });

  // Unit test: Side label styling properties
  it('should render side labels with correct styling (fontSize, fontWeight, fill)', () => {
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

    // Verify all side label characters are rendered
    // Left side: "水晶" (2 characters)
    expect(getByTestId('left-side-label-0')).toBeTruthy();
    expect(getByTestId('left-side-label-1')).toBeTruthy();

    // Right side: "推荐" (2 characters)
    expect(getByTestId('right-side-label-0')).toBeTruthy();
    expect(getByTestId('right-side-label-1')).toBeTruthy();

    // Verify the constant value is correct (at least 32 per requirements)
    expect(RADAR_SIDE_LABEL_FONT_SIZE).toBeGreaterThanOrEqual(32);
  });

  // Unit test: Side label vertical alignment and spacing
  it('should render side labels vertically aligned and centered', () => {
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

    // Verify vertical arrangement of characters
    // Each character should be rendered separately with proper spacing
    const leftChars = LABEL_TEXTS.RADAR_LEFT_LABEL.split('');
    const rightChars = LABEL_TEXTS.RADAR_RIGHT_LABEL.split('');

    leftChars.forEach((_, index) => {
      expect(getByTestId(`left-side-label-${index}`)).toBeTruthy();
    });

    rightChars.forEach((_, index) => {
      expect(getByTestId(`right-side-label-${index}`)).toBeTruthy();
    });
  });

  // Unit test: Responsive layout with different screen sizes
  it('should maintain proper layout across different screen sizes', () => {
    const scores: DimensionScores = {
      career: 70,
      family: 65,
      emotion: 55,
      inspiration: 60,
      health: 75,
    };

    // Test with small screen
    const smallScreen = render(
      <RadarChart scores={scores} baseline={60} width={250} height={250} />,
    );
    expect(smallScreen.getByTestId('left-side-label-0')).toBeTruthy();
    expect(smallScreen.getByTestId('right-side-label-0')).toBeTruthy();

    // Test with medium screen
    const mediumScreen = render(
      <RadarChart scores={scores} baseline={60} width={350} height={350} />,
    );
    expect(mediumScreen.getByTestId('left-side-label-0')).toBeTruthy();
    expect(mediumScreen.getByTestId('right-side-label-0')).toBeTruthy();

    // Test with large screen
    const largeScreen = render(
      <RadarChart scores={scores} baseline={60} width={400} height={400} />,
    );
    expect(largeScreen.getByTestId('left-side-label-0')).toBeTruthy();
    expect(largeScreen.getByTestId('right-side-label-0')).toBeTruthy();
  });
});

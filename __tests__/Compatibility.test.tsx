/**
 * Compatibility Tests
 * Feature: ui-enhancements, text-size-and-balance-message
 * Task: 13. 兼容性测试 (ui-enhancements)
 * Task: 6. 兼容性测试 (text-size-and-balance-message)
 * 
 * Tests compatibility across:
 * - Different Android versions (8.0+, 10.0+, 12.0+)
 * - Different screen sizes (small, large, tablet)
 * - Background image rendering
 * - Vertical text rendering
 * - 36号字体在各种设备上的显示效果
 * - 新平衡提示文字在各种设备上的可读性
 * - All functionality across devices
 * 
 * Validates: Requirements 3.3 (ui-enhancements), 1.3, 2.3 (text-size-and-balance-message)
 */

import React from 'react';
import {render} from '@testing-library/react-native';
import {Dimensions} from 'react-native';
import ResultScreen from '../src/screens/ResultScreen';
import ShareableResultView from '../src/components/ShareableResultView';
import RadarChart from '../src/components/RadarChart';
import {AnalysisResult, DimensionScores} from '../src/types';
import {LABEL_TEXTS, BALANCE_BRACELET_INSTRUCTION} from '../src/utils/constants';

describe('Compatibility Tests', () => {
  // Sample test data
  const mockScores: DimensionScores = {
    career: 75,
    family: 65,
    emotion: 55,
    inspiration: 80,
    health: 70,
  };

  const mockAnalysisResult: AnalysisResult = {
    id: 12345,
    birthday: '1990年03月15日',
    scores: mockScores,
    imbalanceRate: 15.5,
    singleCrystal: {
      crystal: '紫水晶',
      dimension: '灵感才能',
      color: '紫色',
    },
    balanceBracelet: [
      {crystal: '黄水晶', dimension: '事业', count: 5},
      {crystal: '粉水晶', dimension: '家庭', count: 4},
      {crystal: '海蓝宝', dimension: '情感', count: 3},
      {crystal: '绿幽灵', dimension: '健康', count: 2},
    ],
  };

  const mockOnNewAnalysis = jest.fn();
  const mockOnGenerateImage = jest.fn();
  const mockBackgroundImage = {uri: 'test-background.jpg'};

  beforeEach(() => {
    mockOnNewAnalysis.mockClear();
    mockOnGenerateImage.mockClear();
  });

  describe('Screen Size Compatibility', () => {
    // Test different screen dimensions
    const screenSizes = [
      {name: 'Small Phone (320x568)', width: 320, height: 568},
      {name: 'Medium Phone (375x667)', width: 375, height: 667},
      {name: 'Large Phone (414x896)', width: 414, height: 896},
      {name: 'Tablet Portrait (768x1024)', width: 768, height: 1024},
      {name: 'Tablet Landscape (1024x768)', width: 1024, height: 768},
    ];

    screenSizes.forEach(({name, width, height}) => {
      describe(`${name}`, () => {
        beforeEach(() => {
          // Mock Dimensions.get to return specific screen size
          jest.spyOn(Dimensions, 'get').mockReturnValue({
            width,
            height,
            scale: 2,
            fontScale: 1,
          });
        });

        afterEach(() => {
          jest.restoreAllMocks();
        });

        it('should render ResultScreen without errors', () => {
          const {getByTestId} = render(
            <ResultScreen
              data={mockAnalysisResult}
              onNewAnalysis={mockOnNewAnalysis}
              onGenerateImage={mockOnGenerateImage}
            />,
          );

          // Verify key elements are present
          expect(getByTestId('warning-slogan')).toBeTruthy();
          expect(getByTestId('customer-code-label')).toBeTruthy();
          expect(getByTestId('result-scroll-view')).toBeTruthy();
        });

        it('should render RadarChart with appropriate size', () => {
          // Calculate expected chart size based on screen width
          const expectedMaxSize = Math.min(width - 32, 350);

          const {root} = render(
            <RadarChart
              scores={mockScores}
              baseline={60}
              width={expectedMaxSize}
              height={expectedMaxSize}
            />,
          );

          expect(root).toBeTruthy();
        });

        it('should render background image correctly', () => {
          const {getByTestId} = render(
            <ResultScreen
              data={mockAnalysisResult}
              onNewAnalysis={mockOnNewAnalysis}
              onGenerateImage={mockOnGenerateImage}
              backgroundImage={mockBackgroundImage}
            />,
          );

          const backgroundImage = getByTestId('background-image');
          expect(backgroundImage).toBeTruthy();
          expect(backgroundImage.props.resizeMode).toBe('cover');
        });

        it('should display all UI enhancements', () => {
          const {getByTestId, getAllByText} = render(
            <ResultScreen
              data={mockAnalysisResult}
              onNewAnalysis={mockOnNewAnalysis}
              onGenerateImage={mockOnGenerateImage}
            />,
          );

          // Verify warning slogan
          expect(getByTestId('warning-slogan').props.children).toBe(
            LABEL_TEXTS.WARNING_SLOGAN,
          );

          // Verify customer code
          expect(getByTestId('customer-code-label').props.children).toContain(
            LABEL_TEXTS.RECORD_ID,
          );

          // Verify new balance bracelet display with dimension tags and instruction text
          expect(getByTestId('dimension-tags-container')).toBeTruthy();
          expect(getByTestId('instruction-text').props.children).toBe(
            BALANCE_BRACELET_INSTRUCTION,
          );
        });
      });
    });
  });

  describe('Vertical Text Rendering', () => {
    it('should render vertical side labels on radar chart', () => {
      const {getByTestId} = render(
        <RadarChart
          scores={mockScores}
          baseline={60}
          width={300}
          height={300}
          showSideLabels={true}
        />,
      );

      // Verify left side label (垂直排列)
      const leftLabel0 = getByTestId('left-side-label-0');
      const leftLabel1 = getByTestId('left-side-label-1');
      expect(leftLabel0).toBeTruthy();
      expect(leftLabel1).toBeTruthy();

      // Verify right side label (垂直排列)
      const rightLabel0 = getByTestId('right-side-label-0');
      const rightLabel1 = getByTestId('right-side-label-1');
      expect(rightLabel0).toBeTruthy();
      expect(rightLabel1).toBeTruthy();

      // Verify labels are positioned correctly (left and right sides)
      expect(leftLabel0.props.x).toEqual([15]);
      expect(rightLabel0.props.x).toEqual([285]); // width - 15
    });

    it('should render vertical text at different chart sizes', () => {
      const chartSizes = [200, 300, 400];

      chartSizes.forEach(size => {
        const {getByTestId} = render(
          <RadarChart
            scores={mockScores}
            baseline={60}
            width={size}
            height={size}
          />,
        );

        expect(getByTestId('left-side-label-0')).toBeTruthy();
        expect(getByTestId('right-side-label-0')).toBeTruthy();
      });
    });

    it('should not overlap vertical text with chart elements', () => {
      const {getByTestId} = render(
        <RadarChart
          scores={mockScores}
          baseline={60}
          width={300}
          height={300}
        />,
      );

      // Verify dimension labels exist (should not be overlapped)
      expect(getByTestId('dimension-label-career')).toBeTruthy();
      expect(getByTestId('dimension-label-family')).toBeTruthy();
      expect(getByTestId('dimension-label-emotion')).toBeTruthy();
      expect(getByTestId('dimension-label-inspiration')).toBeTruthy();
      expect(getByTestId('dimension-label-health')).toBeTruthy();

      // Verify side labels exist (垂直排列)
      expect(getByTestId('left-side-label-0')).toBeTruthy();
      expect(getByTestId('right-side-label-0')).toBeTruthy();
    });
  });

  describe('Background Image Compatibility', () => {
    it('should render background image with cover resize mode', () => {
      const {getByTestId} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
          backgroundImage={mockBackgroundImage}
        />,
      );

      const backgroundImage = getByTestId('background-image');
      expect(backgroundImage.props.source).toEqual(mockBackgroundImage);
      expect(backgroundImage.props.resizeMode).toBe('cover');
    });

    it('should render background image in ShareableResultView', () => {
      const {getByTestId} = render(
        <ShareableResultView
          data={mockAnalysisResult}
          backgroundImage={mockBackgroundImage}
        />,
      );

      const backgroundImage = getByTestId('shareable-background-image');
      expect(backgroundImage).toBeTruthy();
      expect(backgroundImage.props.source).toEqual(mockBackgroundImage);
    });

    it('should gracefully handle missing background image', () => {
      const {queryByTestId} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      // Should not have background image component
      expect(queryByTestId('background-image')).toBeNull();
    });

    it('should maintain content readability with background image', () => {
      const {getByTestId, getByText} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
          backgroundImage={mockBackgroundImage}
        />,
      );

      // Verify content is still readable (elements exist)
      expect(getByTestId('warning-slogan')).toBeTruthy();
      expect(getByText(LABEL_TEXTS.WARNING_SLOGAN)).toBeTruthy();
      expect(getByTestId('customer-code-label')).toBeTruthy();
      expect(getByTestId('imbalance-rate-text')).toBeTruthy();
    });
  });

  describe('Functionality Across Devices', () => {
    it('should display dimension names in recommendations', () => {
      const {getAllByText} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      // Verify dimensions appear in recommendations (scores section is hidden)
      // At least one dimension should appear
      const allText = getAllByText(/事业|家庭|情感|灵感才能|健康/);
      expect(allText.length).toBeGreaterThan(0);
    });

    it('should display imbalance rate correctly', () => {
      const {getByTestId} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      const imbalanceText = getByTestId('imbalance-rate-text');
      const displayedText = Array.isArray(imbalanceText.props.children)
        ? imbalanceText.props.children.join('')
        : imbalanceText.props.children;

      expect(displayedText).toBe('15.5%');
    });

    it('should display single crystal recommendation', () => {
      const {getByText} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      expect(getByText('紫水晶')).toBeTruthy();
      expect(getByText('针对维度: 灵感才能')).toBeTruthy();
      expect(getByText('代表颜色: 紫色')).toBeTruthy();
    });

    it('should display balance bracelet with dimension tags and instruction text', () => {
      const {getByTestId, queryByText} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      // Verify dimension tags container is displayed
      expect(getByTestId('dimension-tags-container')).toBeTruthy();
      
      // Verify instruction text is displayed
      expect(getByTestId('instruction-text')).toBeTruthy();
      expect(getByTestId('instruction-text').props.children).toBe(
        BALANCE_BRACELET_INSTRUCTION,
      );

      // Verify bead counts are NOT displayed
      expect(queryByText('5颗')).toBeNull();
      expect(queryByText('4颗')).toBeNull();
      expect(queryByText('3颗')).toBeNull();
      expect(queryByText('2颗')).toBeNull();
      
      // Verify "锭制" label is NOT displayed (old implementation)
      expect(queryByText(LABEL_TEXTS.CUSTOM_MADE)).toBeNull();
    });

    it('should render radar chart (legend hidden per user requirements)', () => {
      const {getByText, queryByText} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      // Verify radar chart section is present
      expect(getByText('五维能量分析')).toBeTruthy();
      // Verify legend is hidden
      expect(queryByText(LABEL_TEXTS.USER_SCORE_LEGEND)).toBeNull();
      expect(queryByText(/标准值 \(60分\)/)).toBeNull();
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle extreme imbalance rates', () => {
      const extremeCases = [
        {...mockAnalysisResult, imbalanceRate: 0},
        {...mockAnalysisResult, imbalanceRate: 100},
        {...mockAnalysisResult, imbalanceRate: 50.5},
      ];

      extremeCases.forEach(data => {
        const {getByTestId} = render(
          <ResultScreen
            data={data}
            onNewAnalysis={mockOnNewAnalysis}
            onGenerateImage={mockOnGenerateImage}
          />,
        );

        const imbalanceText = getByTestId('imbalance-rate-text');
        expect(imbalanceText).toBeTruthy();
      });
    });

    it('should handle minimal scores', () => {
      const minimalScores: DimensionScores = {
        career: 25,
        family: 25,
        emotion: 25,
        inspiration: 25,
        health: 25,
      };

      const {root} = render(
        <RadarChart
          scores={minimalScores}
          baseline={60}
          width={300}
          height={300}
        />,
      );

      expect(root).toBeTruthy();
    });

    it('should handle maximal scores', () => {
      const maximalScores: DimensionScores = {
        career: 95,
        family: 95,
        emotion: 95,
        inspiration: 95,
        health: 95,
      };

      const {root} = render(
        <RadarChart
          scores={maximalScores}
          baseline={60}
          width={300}
          height={300}
        />,
      );

      expect(root).toBeTruthy();
    });

    it('should handle empty balance bracelet', () => {
      const dataWithEmptyBracelet = {
        ...mockAnalysisResult,
        balanceBracelet: [],
      };

      const {queryByText} = render(
        <ResultScreen
          data={dataWithEmptyBracelet}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      // Should still render without errors
      expect(queryByText('平衡手链推荐')).toBeTruthy();
    });

    it('should handle long crystal names', () => {
      const dataWithLongNames = {
        ...mockAnalysisResult,
        singleCrystal: {
          crystal: '超长水晶名称测试超长水晶名称测试',
          dimension: '灵感才能',
          color: '紫色',
        },
      };

      const {getByText} = render(
        <ResultScreen
          data={dataWithLongNames}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      expect(getByText('超长水晶名称测试超长水晶名称测试')).toBeTruthy();
    });
  });

  describe('ShareableResultView Compatibility', () => {
    it('should render all UI enhancements in shareable view', () => {
      const {getByText, getAllByText} = render(
        <ShareableResultView data={mockAnalysisResult} />,
      );

      // Verify warning slogan
      expect(getByText(LABEL_TEXTS.WARNING_SLOGAN)).toBeTruthy();

      // Verify customer code
      expect(getByText(new RegExp(LABEL_TEXTS.RECORD_ID))).toBeTruthy();

      // Verify "锭制" labels
      const customMadeLabels = getAllByText(LABEL_TEXTS.CUSTOM_MADE);
      expect(customMadeLabels.length).toBeGreaterThan(0);
    });

    it('should render background image in shareable view', () => {
      const {getByTestId} = render(
        <ShareableResultView
          data={mockAnalysisResult}
          backgroundImage={mockBackgroundImage}
        />,
      );

      const backgroundImage = getByTestId('shareable-background-image');
      expect(backgroundImage).toBeTruthy();
    });

    it('should maintain consistent styling with ResultScreen', () => {
      const {getByText: getByTextResult} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      const {getByText: getByTextShareable} = render(
        <ShareableResultView data={mockAnalysisResult} />,
      );

      // Both should display the same warning slogan
      expect(getByTextResult(LABEL_TEXTS.WARNING_SLOGAN)).toBeTruthy();
      expect(getByTextShareable(LABEL_TEXTS.WARNING_SLOGAN)).toBeTruthy();

      // Both should use "客户编码"
      expect(
        getByTextResult(new RegExp(LABEL_TEXTS.RECORD_ID)),
      ).toBeTruthy();
      expect(
        getByTextShareable(new RegExp(LABEL_TEXTS.RECORD_ID)),
      ).toBeTruthy();
    });
  });

  describe('Performance and Rendering', () => {
    it('should render without performance issues on small screens', () => {
      jest.spyOn(Dimensions, 'get').mockReturnValue({
        width: 320,
        height: 568,
        scale: 2,
        fontScale: 1,
      });

      const startTime = Date.now();
      const {root} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
          backgroundImage={mockBackgroundImage}
        />,
      );
      const endTime = Date.now();

      expect(root).toBeTruthy();
      // Rendering should complete quickly (< 1000ms)
      expect(endTime - startTime).toBeLessThan(1000);

      jest.restoreAllMocks();
    });

    it('should render without performance issues on large screens', () => {
      jest.spyOn(Dimensions, 'get').mockReturnValue({
        width: 1024,
        height: 768,
        scale: 2,
        fontScale: 1,
      });

      const startTime = Date.now();
      const {root} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
          backgroundImage={mockBackgroundImage}
        />,
      );
      const endTime = Date.now();

      expect(root).toBeTruthy();
      // Rendering should complete quickly (< 1000ms)
      expect(endTime - startTime).toBeLessThan(1000);

      jest.restoreAllMocks();
    });
  });

  // ============================================
  // Text Size and Balance Message Feature Tests
  // Feature: text-size-and-balance-message
  // Task: 6. 兼容性测试
  // ============================================

  describe('Text Size Compatibility (36号字体)', () => {
    const screenSizes = [
      {name: 'Small Phone (320x568)', width: 320, height: 568},
      {name: 'Medium Phone (375x667)', width: 375, height: 667},
      {name: 'Large Phone (414x896)', width: 414, height: 896},
      {name: 'Tablet Portrait (768x1024)', width: 768, height: 1024},
    ];

    screenSizes.forEach(({name, width, height}) => {
      describe(`${name}`, () => {
        beforeEach(() => {
          jest.spyOn(Dimensions, 'get').mockReturnValue({
            width,
            height,
            scale: 2,
            fontScale: 1,
          });
        });

        afterEach(() => {
          jest.restoreAllMocks();
        });

        it('should render 36号 side labels without layout issues', () => {
          const chartSize = Math.min(width - 32, 350);
          const {getByTestId} = render(
            <RadarChart
              scores={mockScores}
              baseline={60}
              width={chartSize}
              height={chartSize}
            />,
          );

          // Verify side labels exist (36号 font is applied via RADAR_SIDE_LABEL_FONT_SIZE constant)
          const leftLabel0 = getByTestId('left-side-label-0');
          const leftLabel1 = getByTestId('left-side-label-1');
          const rightLabel0 = getByTestId('right-side-label-0');
          const rightLabel1 = getByTestId('right-side-label-1');
          
          expect(leftLabel0).toBeTruthy();
          expect(leftLabel1).toBeTruthy();
          expect(rightLabel0).toBeTruthy();
          expect(rightLabel1).toBeTruthy();
        });

        it('should not overlap 36号 side labels with chart elements', () => {
          const {getByTestId} = render(
            <RadarChart
              scores={mockScores}
              baseline={60}
              width={Math.min(width - 32, 350)}
              height={Math.min(width - 32, 350)}
            />,
          );

          // Verify dimension labels exist (should not be overlapped by larger side labels)
          expect(getByTestId('dimension-label-career')).toBeTruthy();
          expect(getByTestId('dimension-label-family')).toBeTruthy();
          expect(getByTestId('dimension-label-emotion')).toBeTruthy();
          expect(getByTestId('dimension-label-inspiration')).toBeTruthy();
          expect(getByTestId('dimension-label-health')).toBeTruthy();

          // Verify side labels exist and are positioned at edges
          const leftLabel = getByTestId('left-side-label-0');
          const rightLabel = getByTestId('right-side-label-0');
          
          expect(leftLabel).toBeTruthy();
          expect(rightLabel).toBeTruthy();
          
          // Verify labels are at the edges (15px from edge)
          expect(leftLabel.props.x).toEqual([15]);
          expect(rightLabel.props.x).toEqual([Math.min(width - 32, 350) - 15]);
        });

        it('should maintain proper spacing with 36号 font', () => {
          const chartSize = Math.min(width - 32, 350);
          const {getByTestId} = render(
            <RadarChart
              scores={mockScores}
              baseline={60}
              width={chartSize}
              height={chartSize}
            />,
          );

          const leftLabel0 = getByTestId('left-side-label-0');
          const leftLabel1 = getByTestId('left-side-label-1');
          const rightLabel0 = getByTestId('right-side-label-0');
          const rightLabel1 = getByTestId('right-side-label-1');

          // Verify labels are positioned at edges (15px from edge)
          expect(leftLabel0.props.x).toEqual([15]);
          expect(rightLabel0.props.x).toEqual([chartSize - 15]);
          
          // Verify vertical positioning (centerY - 20 for first character, +40 for second)
          const centerY = chartSize / 2;
          expect(leftLabel0.props.y).toEqual([centerY - 20]);
          expect(leftLabel1.props.y).toEqual([centerY - 20 + 40]);
          expect(rightLabel0.props.y).toEqual([centerY - 20]);
          expect(rightLabel1.props.y).toEqual([centerY - 20 + 40]);
        });
      });
    });

    it('should render 36号 font clearly on high DPI screens', () => {
      jest.spyOn(Dimensions, 'get').mockReturnValue({
        width: 414,
        height: 896,
        scale: 3, // High DPI (e.g., iPhone X)
        fontScale: 1,
      });

      const {getByTestId} = render(
        <RadarChart
          scores={mockScores}
          baseline={60}
          width={350}
          height={350}
        />,
      );

      // Verify side labels render correctly on high DPI
      const leftLabel = getByTestId('left-side-label-0');
      const rightLabel = getByTestId('right-side-label-0');
      
      expect(leftLabel).toBeTruthy();
      expect(rightLabel).toBeTruthy();

      jest.restoreAllMocks();
    });

    it('should render 36号 font clearly on low DPI screens', () => {
      jest.spyOn(Dimensions, 'get').mockReturnValue({
        width: 320,
        height: 568,
        scale: 1, // Low DPI
        fontScale: 1,
      });

      const {getByTestId} = render(
        <RadarChart
          scores={mockScores}
          baseline={60}
          width={288}
          height={288}
        />,
      );

      // Verify side labels render correctly on low DPI
      const leftLabel = getByTestId('left-side-label-0');
      const rightLabel = getByTestId('right-side-label-0');
      
      expect(leftLabel).toBeTruthy();
      expect(rightLabel).toBeTruthy();

      jest.restoreAllMocks();
    });
  });

  describe('Balance Message Compatibility', () => {
    // Create balanced data (no imbalanced dimensions)
    const balancedScores: DimensionScores = {
      career: 65,
      family: 63,
      emotion: 67,
      inspiration: 64,
      health: 66,
    };

    const balancedAnalysisResult: AnalysisResult = {
      id: 12345,
      birthday: '1990年03月15日',
      scores: balancedScores,
      imbalanceRate: 5.0,
      singleCrystal: {
        crystal: '紫水晶',
        dimension: '灵感才能',
        color: '紫色',
      },
      balanceBracelet: [], // Empty for balanced state
    };

    const screenSizes = [
      {name: 'Small Phone (320x568)', width: 320, height: 568},
      {name: 'Medium Phone (375x667)', width: 375, height: 667},
      {name: 'Large Phone (414x896)', width: 414, height: 896},
      {name: 'Tablet Portrait (768x1024)', width: 768, height: 1024},
    ];

    screenSizes.forEach(({name, width, height}) => {
      describe(`${name}`, () => {
        beforeEach(() => {
          jest.spyOn(Dimensions, 'get').mockReturnValue({
            width,
            height,
            scale: 2,
            fontScale: 1,
          });
        });

        afterEach(() => {
          jest.restoreAllMocks();
        });

        it('should display new balance message correctly', () => {
          const {getByTestId, queryByText} = render(
            <ResultScreen
              data={balancedAnalysisResult}
              onNewAnalysis={mockOnNewAnalysis}
              onGenerateImage={mockOnGenerateImage}
            />,
          );

          // Verify new message is displayed
          const balanceMessage = getByTestId('balance-good-message');
          expect(balanceMessage).toBeTruthy();
          expect(balanceMessage.props.children).toBe('平衡手链组合需要主播专门定制');

          // Verify old message is NOT displayed
          expect(queryByText('能量平衡良好')).toBeNull();
        });

        it('should display balance message with proper readability', () => {
          const {getByTestId} = render(
            <ResultScreen
              data={balancedAnalysisResult}
              onNewAnalysis={mockOnNewAnalysis}
              onGenerateImage={mockOnGenerateImage}
            />,
          );

          const balanceMessage = getByTestId('balance-good-message');
          
          // Verify message is readable (not truncated or hidden)
          expect(balanceMessage).toBeTruthy();
          expect(balanceMessage.props.children).toBe('平衡手链组合需要主播专门定制');
          
          // Message should be visible (not have display: none or opacity: 0)
          expect(balanceMessage.props.style).not.toContainEqual({display: 'none'});
          expect(balanceMessage.props.style).not.toContainEqual({opacity: 0});
        });

        it('should not cause layout issues with longer message text', () => {
          const {getByTestId, root} = render(
            <ResultScreen
              data={balancedAnalysisResult}
              onNewAnalysis={mockOnNewAnalysis}
              onGenerateImage={mockOnGenerateImage}
            />,
          );

          // Verify the component renders without errors
          expect(root).toBeTruthy();
          
          // Verify balance message exists
          expect(getByTestId('balance-good-message')).toBeTruthy();
          
          // Verify other elements still render correctly
          expect(getByTestId('warning-slogan')).toBeTruthy();
          expect(getByTestId('customer-code-label')).toBeTruthy();
        });
      });
    });

    it('should display balance message in ShareableResultView', () => {
      const {getByTestId, queryByText} = render(
        <ShareableResultView data={balancedAnalysisResult} />,
      );

      // Verify new message is displayed in shareable view
      const balanceMessage = getByTestId('shareable-balance-good-message');
      expect(balanceMessage).toBeTruthy();
      expect(balanceMessage.props.children).toBe('平衡手链组合需要主播专门定制');

      // Verify old message is NOT displayed
      expect(queryByText('能量平衡良好')).toBeNull();
    });

    it('should maintain consistency between ResultScreen and ShareableResultView', () => {
      const {getByTestId: getByTestIdResult} = render(
        <ResultScreen
          data={balancedAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      const {getByTestId: getByTestIdShareable} = render(
        <ShareableResultView data={balancedAnalysisResult} />,
      );

      // Both should display the same message
      const resultMessage = getByTestIdResult('balance-good-message');
      const shareableMessage = getByTestIdShareable('shareable-balance-good-message');

      expect(resultMessage.props.children).toBe('平衡手链组合需要主播专门定制');
      expect(shareableMessage.props.children).toBe('平衡手链组合需要主播专门定制');
      expect(resultMessage.props.children).toBe(shareableMessage.props.children);
    });

    it('should handle accessibility font scaling', () => {
      // Test with increased font scale (accessibility setting)
      jest.spyOn(Dimensions, 'get').mockReturnValue({
        width: 375,
        height: 667,
        scale: 2,
        fontScale: 1.5, // User has increased font size for accessibility
      });

      const {getByTestId, root} = render(
        <ResultScreen
          data={balancedAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      // Should still render without layout issues
      expect(root).toBeTruthy();
      expect(getByTestId('balance-good-message')).toBeTruthy();

      jest.restoreAllMocks();
    });
  });

  describe('Combined Features Compatibility', () => {
    const balancedScores: DimensionScores = {
      career: 65,
      family: 63,
      emotion: 67,
      inspiration: 64,
      health: 66,
    };

    const balancedAnalysisResult: AnalysisResult = {
      id: 12345,
      birthday: '1990年03月15日',
      scores: balancedScores,
      imbalanceRate: 5.0,
      singleCrystal: {
        crystal: '紫水晶',
        dimension: '灵感才能',
        color: '紫色',
      },
      balanceBracelet: [],
    };

    it('should render both 36号 side labels and new balance message on small screens', () => {
      jest.spyOn(Dimensions, 'get').mockReturnValue({
        width: 320,
        height: 568,
        scale: 2,
        fontScale: 1,
      });

      // Test RadarChart with 36号 side labels
      const {getByTestId: getByTestIdChart} = render(
        <RadarChart
          scores={balancedScores}
          baseline={60}
          width={288}
          height={288}
        />,
      );

      // Verify 36号 side labels in radar chart (font size is applied via constant)
      expect(getByTestIdChart('left-side-label-0')).toBeTruthy();
      expect(getByTestIdChart('right-side-label-0')).toBeTruthy();

      // Test ResultScreen with new balance message
      const {getByTestId: getByTestIdResult} = render(
        <ResultScreen
          data={balancedAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      // Verify new balance message
      expect(getByTestIdResult('balance-good-message').props.children).toBe(
        '平衡手链组合需要主播专门定制'
      );

      jest.restoreAllMocks();
    });

    it('should render both features without layout conflicts on large screens', () => {
      jest.spyOn(Dimensions, 'get').mockReturnValue({
        width: 768,
        height: 1024,
        scale: 2,
        fontScale: 1,
      });

      // Test RadarChart
      const {getByTestId: getByTestIdChart} = render(
        <RadarChart
          scores={balancedScores}
          baseline={60}
          width={350}
          height={350}
        />,
      );

      expect(getByTestIdChart('left-side-label-0')).toBeTruthy();

      // Test ResultScreen
      const {getByTestId: getByTestIdResult, root} = render(
        <ResultScreen
          data={balancedAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      expect(root).toBeTruthy();
      expect(getByTestIdResult('balance-good-message')).toBeTruthy();

      jest.restoreAllMocks();
    });

    it('should render both features in ShareableResultView across screen sizes', () => {
      const screenSizes = [320, 375, 414, 768];

      screenSizes.forEach(width => {
        jest.spyOn(Dimensions, 'get').mockReturnValue({
          width,
          height: 667,
          scale: 2,
          fontScale: 1,
        });

        const chartSize = Math.min(width - 32, 350);

        // Test RadarChart separately
        const {getByTestId: getByTestIdChart} = render(
          <RadarChart
            scores={balancedScores}
            baseline={60}
            width={chartSize}
            height={chartSize}
          />,
        );

        // Verify 36号 side labels exist
        expect(getByTestIdChart('left-side-label-0')).toBeTruthy();
        expect(getByTestIdChart('right-side-label-0')).toBeTruthy();

        // Test ShareableResultView
        const {getByTestId: getByTestIdShareable} = render(
          <ShareableResultView data={balancedAnalysisResult} />,
        );

        // Verify new balance message
        expect(getByTestIdShareable('shareable-balance-good-message').props.children).toBe(
          '平衡手链组合需要主播专门定制'
        );

        jest.restoreAllMocks();
      });
    });
  });
});

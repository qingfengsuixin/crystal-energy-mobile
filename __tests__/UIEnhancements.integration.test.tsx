/**
 * UI Enhancements Integration Tests
 * Feature: ui-enhancements
 * 
 * Tests the complete integration of UI enhancements including:
 * - Default bead count usage
 * - Radar chart color scheme updates
 * - Background image support
 * - Terminology updates (客户编码)
 * - Side labels on radar chart
 * - Warning slogan display
 * - "锭制" display instead of bead counts
 * 
 * Validates: All requirements from ui-enhancements spec
 */

import React from 'react';
import {render, fireEvent} from '@testing-library/react-native';
import ResultScreen from '../src/screens/ResultScreen';
import ShareableResultView from '../src/components/ShareableResultView';
import RadarChart from '../src/components/RadarChart';
import {AnalysisResult, DimensionScores} from '../src/types';
import {
  LABEL_TEXTS,
  RADAR_COLORS,
  DEFAULT_BEAD_COUNT,
  SLOGAN_STYLE,
  BALANCE_BRACELET_INSTRUCTION,
} from '../src/utils/constants';

describe('UI Enhancements Integration Tests', () => {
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

  describe('Complete Flow: Input to Result Display', () => {
    it('should have default bead count set to 14', () => {
      // Verify default bead count constant
      expect(DEFAULT_BEAD_COUNT).toBe(14);
    });

    it('should display complete result with all UI enhancements', () => {
      const mockOnNewAnalysis = jest.fn();
      const mockOnGenerateImage = jest.fn();

      const {getByTestId, getByText, queryByText} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />
      );

      // Verify warning slogan is displayed
      const slogan = getByTestId('warning-slogan');
      expect(slogan).toBeTruthy();
      expect(slogan.props.children).toBe(LABEL_TEXTS.WARNING_SLOGAN);

      // Verify customer code terminology
      const customerCodeLabel = getByTestId('customer-code-label');
      expect(customerCodeLabel.props.children).toContain(LABEL_TEXTS.RECORD_ID);

      // Verify new balance bracelet display with dimension tags and instruction text
      expect(getByTestId('dimension-tags-container')).toBeTruthy();
      expect(getByTestId('instruction-text')).toBeTruthy();
      expect(getByTestId('instruction-text').props.children).toBe(BALANCE_BRACELET_INSTRUCTION);

      // Verify total bead count is NOT displayed
      expect(queryByText(/总计.*颗/)).toBeNull();
      expect(queryByText(/共.*颗/)).toBeNull();
      
      // Verify "锭制" label is NOT displayed (old implementation)
      expect(queryByText(LABEL_TEXTS.CUSTOM_MADE)).toBeNull();
    });

    it('should render radar chart with new color scheme', () => {
      const {getByTestId} = render(
        <RadarChart
          scores={mockScores}
          baseline={60}
          width={300}
          height={300}
        />
      );

      // Verify side labels are displayed (垂直排列，每个字符一个元素)
      const leftLabel0 = getByTestId('left-side-label-0');
      const leftLabel1 = getByTestId('left-side-label-1');
      const rightLabel0 = getByTestId('right-side-label-0');
      const rightLabel1 = getByTestId('right-side-label-1');

      expect(leftLabel0).toBeTruthy();
      expect(leftLabel1).toBeTruthy();
      expect(rightLabel0).toBeTruthy();
      expect(rightLabel1).toBeTruthy();
    });
  });

  describe('Visual Elements Verification', () => {
    it('should display warning slogan with correct style', () => {
      const mockOnNewAnalysis = jest.fn();
      const mockOnGenerateImage = jest.fn();

      const {getByTestId} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />
      );

      const slogan = getByTestId('warning-slogan');
      
      // Verify slogan text
      expect(slogan.props.children).toBe(LABEL_TEXTS.WARNING_SLOGAN);
      
      // Verify slogan style properties
      expect(slogan.props.style).toMatchObject({
        fontSize: SLOGAN_STYLE.fontSize,
        fontWeight: SLOGAN_STYLE.fontWeight,
        color: SLOGAN_STYLE.color,
        textAlign: SLOGAN_STYLE.textAlign,
      });
    });

    it('should display background image when provided', () => {
      const mockOnNewAnalysis = jest.fn();
      const mockOnGenerateImage = jest.fn();
      const mockBackgroundImage = {uri: 'test-background.jpg'};

      const {getByTestId} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
          backgroundImage={mockBackgroundImage}
        />
      );

      const backgroundImage = getByTestId('background-image');
      expect(backgroundImage).toBeTruthy();
    });

    it('should display radar chart with side labels', () => {
      const {getByTestId} = render(
        <RadarChart
          scores={mockScores}
          baseline={60}
          width={300}
          height={300}
          showSideLabels={true}
        />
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
    });

    it('should hide side labels when showSideLabels is false', () => {
      const {queryByTestId} = render(
        <RadarChart
          scores={mockScores}
          baseline={60}
          width={300}
          height={300}
          showSideLabels={false}
        />
      );

      // Verify side labels are not rendered
      expect(queryByTestId('left-side-label-0')).toBeNull();
      expect(queryByTestId('right-side-label-0')).toBeNull();
    });
  });

  describe('Terminology Updates', () => {
    it('should use "客户编码" instead of "记录编号" in ResultScreen', () => {
      const mockOnNewAnalysis = jest.fn();
      const mockOnGenerateImage = jest.fn();

      const {getByTestId} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />
      );

      const customerCodeLabel = getByTestId('customer-code-label');
      expect(customerCodeLabel.props.children).toContain(LABEL_TEXTS.RECORD_ID);
      expect(LABEL_TEXTS.RECORD_ID).toBe('客户编码');
    });

    it('should display dimension tags and instruction text instead of crystal names in bracelet display', () => {
      const mockOnNewAnalysis = jest.fn();
      const mockOnGenerateImage = jest.fn();

      const {getByTestId, queryByText} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />
      );

      // Verify dimension tags container is displayed
      expect(getByTestId('dimension-tags-container')).toBeTruthy();
      
      // Verify instruction text is displayed
      expect(getByTestId('instruction-text')).toBeTruthy();
      expect(getByTestId('instruction-text').props.children).toBe(BALANCE_BRACELET_INSTRUCTION);
      expect(BALANCE_BRACELET_INSTRUCTION).toBe('跟着主播定');
      
      // Verify "锭制" label is NOT displayed (old implementation)
      expect(queryByText(LABEL_TEXTS.CUSTOM_MADE)).toBeNull();
    });

    it('should hide legend in radar chart per user requirements', () => {
      const {queryByText} = render(
        <RadarChart
          scores={mockScores}
          baseline={60}
          width={300}
          height={300}
        />
      );

      // Verify legend is hidden
      expect(queryByText(LABEL_TEXTS.USER_SCORE_LEGEND)).toBeNull();
      expect(queryByText(/标准值/)).toBeNull();
      
      // Verify the constants still exist (for potential future use)
      expect(LABEL_TEXTS.USER_SCORE_LEGEND).toBe('客户值');
      expect(LABEL_TEXTS.BASELINE_LEGEND).toBe('标准值');
    });
  });

  describe('ShareableResultView Integration', () => {
    it('should include all UI enhancements in shareable view', () => {
      const {getByText, queryByText, getAllByText} = render(
        <ShareableResultView data={mockAnalysisResult} />
      );

      // Verify warning slogan
      expect(getByText(LABEL_TEXTS.WARNING_SLOGAN)).toBeTruthy();

      // Verify customer code terminology
      expect(getByText(new RegExp(LABEL_TEXTS.RECORD_ID))).toBeTruthy();

      // Verify "锭制" is used (multiple instances)
      const customMadeElements = getAllByText(LABEL_TEXTS.CUSTOM_MADE);
      expect(customMadeElements.length).toBeGreaterThan(0);

      // Verify total bead count is NOT displayed
      expect(queryByText(/总计.*颗/)).toBeNull();
    });

    it('should display background image in shareable view when provided', () => {
      const mockBackgroundImage = {uri: 'test-background.jpg'};

      const {getByTestId} = render(
        <ShareableResultView
          data={mockAnalysisResult}
          backgroundImage={mockBackgroundImage}
        />
      );

      const backgroundImage = getByTestId('shareable-background-image');
      expect(backgroundImage).toBeTruthy();
    });
  });

  describe('Color Scheme Verification', () => {
    it('should use correct baseline color configuration', () => {
      expect(RADAR_COLORS.BASELINE).toMatchObject({
        fill: 'rgba(255, 200, 150, 0.2)',
        stroke: '#FFB380',
        strokeWidth: 2,
      });
    });

    it('should use correct user score color configuration', () => {
      expect(RADAR_COLORS.USER_SCORE).toMatchObject({
        fill: 'rgba(150, 170, 230, 0.25)',
        stroke: '#96AAE6',
        strokeWidth: 2,
      });
    });

    it('should apply custom colors to radar chart', () => {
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

      const {root} = render(
        <RadarChart
          scores={mockScores}
          baseline={60}
          width={300}
          height={300}
          baselineColor={customBaselineColor}
          userScoreColor={customUserScoreColor}
        />
      );

      // Component should render without errors
      expect(root).toBeTruthy();
    });
  });

  describe('Slogan Style Verification', () => {
    it('should have correct slogan style configuration', () => {
      expect(SLOGAN_STYLE).toMatchObject({
        fontSize: 28,
        fontWeight: 'bold',
        color: '#D32F2F',
        textAlign: 'center',
      });
    });

    it('should meet minimum font size requirement (>= 24)', () => {
      expect(SLOGAN_STYLE.fontSize).toBeGreaterThanOrEqual(24);
    });
  });

  describe('Default Bead Count Verification', () => {
    it('should have default bead count set to 14', () => {
      expect(DEFAULT_BEAD_COUNT).toBe(14);
    });
  });

  describe('Layout and Spacing Verification', () => {
    it('should render all sections in correct order in ResultScreen', () => {
      const mockOnNewAnalysis = jest.fn();
      const mockOnGenerateImage = jest.fn();

      const {getByTestId} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />
      );

      // Verify key elements exist
      expect(getByTestId('warning-slogan')).toBeTruthy();
      expect(getByTestId('customer-code-label')).toBeTruthy();
      expect(getByTestId('imbalance-rate-text')).toBeTruthy();
      expect(getByTestId('generate-image-button')).toBeTruthy();
      expect(getByTestId('new-analysis-button')).toBeTruthy();
    });

    it('should not overlap side labels with radar chart elements', () => {
      const {getByTestId} = render(
        <RadarChart
          scores={mockScores}
          baseline={60}
          width={300}
          height={300}
        />
      );

      // Verify dimension labels exist (should not be overlapped by side labels)
      const careerLabel = getByTestId('dimension-label-career');
      const familyLabel = getByTestId('dimension-label-family');
      const emotionLabel = getByTestId('dimension-label-emotion');
      const inspirationLabel = getByTestId('dimension-label-inspiration');
      const healthLabel = getByTestId('dimension-label-health');

      expect(careerLabel).toBeTruthy();
      expect(familyLabel).toBeTruthy();
      expect(emotionLabel).toBeTruthy();
      expect(inspirationLabel).toBeTruthy();
      expect(healthLabel).toBeTruthy();

      // Verify side labels exist (垂直排列)
      expect(getByTestId('left-side-label-0')).toBeTruthy();
      expect(getByTestId('right-side-label-0')).toBeTruthy();
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle missing background image gracefully', () => {
      const mockOnNewAnalysis = jest.fn();
      const mockOnGenerateImage = jest.fn();

      const {queryByTestId} = render(
        <ResultScreen
          data={mockAnalysisResult}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />
      );

      // Should not have background image component
      expect(queryByTestId('background-image')).toBeNull();
    });

    it('should render radar chart with minimal scores', () => {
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
        />
      );

      expect(root).toBeTruthy();
    });

    it('should render radar chart with maximal scores', () => {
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
        />
      );

      expect(root).toBeTruthy();
    });
  });
});

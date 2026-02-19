/**
 * InputScreen Tests
 */

import React from 'react';
import {render, fireEvent} from '@testing-library/react-native';
import * as fc from 'fast-check';
import {InputScreen} from '../src/screens/InputScreen';
import {DEFAULT_BEAD_COUNT} from '../src/utils/constants';

describe('InputScreen', () => {
  const mockOnAnalyze = jest.fn();
  const mockOnQuery = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ============================================================================
  // Property 1: Default bead count consistency
  // Feature: ui-enhancements, Property 1: 默认珠子数一致性
  // Validates: Requirements 1.2
  // ============================================================================
  describe('Property 1: Default bead count consistency', () => {
    it('should always use DEFAULT_BEAD_COUNT (14) when generating recommendations', () => {
      fc.assert(
        fc.property(
          fc.integer({min: 0, max: 99}),
          fc.integer({min: 1, max: 12}),
          fc.integer({min: 1, max: 31}),
          (year, month, day) => {
            // 清除之前的调用
            mockOnAnalyze.mockClear();

            const {getByPlaceholderText, getByText} = render(
              <InputScreen onAnalyze={mockOnAnalyze} onQuery={mockOnQuery} />,
            );

            const birthdayInput = getByPlaceholderText('例如：951026');

            // 构造有效的生日字符串
            const yearStr = year.toString().padStart(2, '0');
            const monthStr = month.toString().padStart(2, '0');
            const dayStr = day.toString().padStart(2, '0');
            const birthday = `${yearStr}${monthStr}${dayStr}`;

            // 输入生日
            fireEvent.changeText(birthdayInput, birthday);

            // 点击分析按钮
            const analyzeButton = getByText('开始分析');
            fireEvent.press(analyzeButton);

            // 验证：对于任何有效生日，应该使用 DEFAULT_BEAD_COUNT (14)
            if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
              expect(mockOnAnalyze).toHaveBeenCalledWith(
                birthday,
                DEFAULT_BEAD_COUNT,
              );
            }
          },
        ),
        {numRuns: 50},
      );
    });
  });

  // ============================================================================
  // Unit Test: Bead count input should not exist
  // Validates: Requirements 1.1
  // ============================================================================
  describe('Bead count input removal', () => {
    it('should not display bead count input field', () => {
      const {queryByTestId, queryByText} = render(
        <InputScreen onAnalyze={mockOnAnalyze} onQuery={mockOnQuery} />,
      );

      // 验证珠子数量输入框不存在
      const beadCountInput = queryByTestId('beadCountInput');
      expect(beadCountInput).toBeNull();

      // 验证珠子数量标签不存在
      const beadCountLabel = queryByText('手串珠子数量');
      expect(beadCountLabel).toBeNull();
    });
  });

  // ============================================================================
  // Unit Test: Input keyboard types
  // Validates: Requirements 7.2
  // ============================================================================
  describe('Input keyboard types', () => {
    it('should use numeric keyboard for birthday input', () => {
      const {getByPlaceholderText} = render(
        <InputScreen onAnalyze={mockOnAnalyze} onQuery={mockOnQuery} />,
      );

      const birthdayInput = getByPlaceholderText('例如：951026');
      expect(birthdayInput.props.keyboardType).toBe('numeric');
    });

    it('should use numeric keyboard for record ID input', () => {
      const {getByPlaceholderText} = render(
        <InputScreen onAnalyze={mockOnAnalyze} onQuery={mockOnQuery} />,
      );

      const recordIdInput = getByPlaceholderText('输入记录编号');
      expect(recordIdInput.props.keyboardType).toBe('numeric');
    });
  });

  // ============================================================================
  // Additional unit tests
  // ============================================================================
  describe('Birthday validation', () => {
    it('should show error for invalid birthday format', () => {
      const {getByPlaceholderText, getByText} = render(
        <InputScreen onAnalyze={mockOnAnalyze} onQuery={mockOnQuery} />,
      );

      const birthdayInput = getByPlaceholderText('例如：951026');
      const analyzeButton = getByText('开始分析');

      // 输入无效格式
      fireEvent.changeText(birthdayInput, '12345');
      fireEvent.press(analyzeButton);

      // 应该显示错误消息
      expect(
        getByText('请输入正确的生日格式（YYMMDD），例如：951026'),
      ).toBeTruthy();
      expect(mockOnAnalyze).not.toHaveBeenCalled();
    });

    it('should show error for invalid month', () => {
      const {getByPlaceholderText, getByText} = render(
        <InputScreen onAnalyze={mockOnAnalyze} onQuery={mockOnQuery} />,
      );

      const birthdayInput = getByPlaceholderText('例如：951026');
      const analyzeButton = getByText('开始分析');

      // 输入无效月份
      fireEvent.changeText(birthdayInput, '951326');
      fireEvent.press(analyzeButton);

      // 应该显示错误消息
      expect(getByText('月份必须在 01-12 之间')).toBeTruthy();
      expect(mockOnAnalyze).not.toHaveBeenCalled();
    });

    it('should show error for invalid day', () => {
      const {getByPlaceholderText, getByText} = render(
        <InputScreen onAnalyze={mockOnAnalyze} onQuery={mockOnQuery} />,
      );

      const birthdayInput = getByPlaceholderText('例如：951026');
      const analyzeButton = getByText('开始分析');

      // 输入无效日期
      fireEvent.changeText(birthdayInput, '951032');
      fireEvent.press(analyzeButton);

      // 应该显示错误消息
      expect(getByText('日期必须在 01-31 之间')).toBeTruthy();
      expect(mockOnAnalyze).not.toHaveBeenCalled();
    });

    it('should accept valid birthday', () => {
      const {getByPlaceholderText, getByText} = render(
        <InputScreen onAnalyze={mockOnAnalyze} onQuery={mockOnQuery} />,
      );

      const birthdayInput = getByPlaceholderText('例如：951026');
      const analyzeButton = getByText('开始分析');

      // 输入有效生日
      fireEvent.changeText(birthdayInput, '951026');
      fireEvent.press(analyzeButton);

      // 应该调用 onAnalyze with DEFAULT_BEAD_COUNT (14)
      expect(mockOnAnalyze).toHaveBeenCalledWith('951026', DEFAULT_BEAD_COUNT);
    });
  });

  describe('Record query', () => {
    it('should call onQuery with valid record ID', () => {
      const {getByPlaceholderText, getByText} = render(
        <InputScreen onAnalyze={mockOnAnalyze} onQuery={mockOnQuery} />,
      );

      const recordIdInput = getByPlaceholderText('输入记录编号');
      const queryButton = getByText('查询记录');

      fireEvent.changeText(recordIdInput, '123');
      fireEvent.press(queryButton);

      expect(mockOnQuery).toHaveBeenCalledWith(123);
    });

    it('should show error for empty record ID', () => {
      const {getByText} = render(
        <InputScreen onAnalyze={mockOnAnalyze} onQuery={mockOnQuery} />,
      );

      const queryButton = getByText('查询记录');
      fireEvent.press(queryButton);

      expect(getByText('请输入记录编号')).toBeTruthy();
      expect(mockOnQuery).not.toHaveBeenCalled();
    });
  });
});

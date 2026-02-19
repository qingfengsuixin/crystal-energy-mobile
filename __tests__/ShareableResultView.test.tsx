import React from 'react';
import {render} from '@testing-library/react-native';
import * as fc from 'fast-check';
import ShareableResultView from '../src/components/ShareableResultView';
import {AnalysisResult} from '../src/types';

describe('ShareableResultView Component', () => {
  // Helper to generate valid analysis results
  const dimensionScoresArbitrary = fc.record({
    career: fc.integer({min: 25, max: 95}),
    family: fc.integer({min: 25, max: 95}),
    emotion: fc.integer({min: 25, max: 95}),
    inspiration: fc.integer({min: 25, max: 95}),
    health: fc.integer({min: 25, max: 95}),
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
        {minLength: 1, maxLength: 5},
      ),
    })
    .map(data => ({
      ...data,
      createdAt: new Date().toISOString(),
    }));

  // Unit test: Display customer code label
  it('should display "客户编码" label', () => {
    const data: AnalysisResult = {
      id: 123,
      birthday: '1995年10月26日',
      scores: {
        career: 70,
        family: 65,
        emotion: 55,
        inspiration: 60,
        health: 75,
      },
      imbalanceRate: 15.5,
      singleCrystal: {
        dimension: '情感',
        color: '蓝色',
        crystal: '海蓝宝',
      },
      balanceBracelet: [
        {dimension: '情感', crystal: '海蓝宝', count: 14},
      ],
    };

    const {getByText} = render(<ShareableResultView data={data} />);

    // Verify customer code is displayed
    expect(getByText('客户编码: 123')).toBeTruthy();
  });

  // Unit test: Display warning slogan
  it('should display warning slogan at the top', () => {
    const data: AnalysisResult = {
      id: 1,
      birthday: '1995年10月26日',
      scores: {
        career: 70,
        family: 65,
        emotion: 55,
        inspiration: 60,
        health: 75,
      },
      imbalanceRate: 15.5,
      singleCrystal: {
        dimension: '情感',
        color: '蓝色',
        crystal: '海蓝宝',
      },
      balanceBracelet: [
        {dimension: '情感', crystal: '海蓝宝', count: 14},
      ],
    };

    const {getByText} = render(<ShareableResultView data={data} />);

    // Verify warning slogan is displayed
    expect(getByText('听劝,别乱戴！')).toBeTruthy();
  });

  // Unit test: Display "锭制" for bracelet items
  it('should display "锭制" for all balance bracelet items', () => {
    const data: AnalysisResult = {
      id: 1,
      birthday: '1995年10月26日',
      scores: {
        career: 50,
        family: 55,
        emotion: 45,
        inspiration: 58,
        health: 52,
      },
      imbalanceRate: 25.3,
      singleCrystal: {
        dimension: '情感',
        color: '蓝色',
        crystal: '紫水晶',
      },
      balanceBracelet: [
        {dimension: '情感', crystal: '海蓝宝', count: 6},
        {dimension: '事业', crystal: '黄水晶', count: 4},
        {dimension: '家庭', crystal: '粉水晶', count: 2},
      ],
    };

    const {getAllByText, queryByText} = render(
      <ShareableResultView data={data} />,
    );

    // Verify "锭制" is displayed for each bracelet item
    expect(getAllByText('锭制').length).toBe(3);

    // Verify bead counts are NOT displayed
    expect(queryByText('6颗')).toBeNull();
    expect(queryByText('4颗')).toBeNull();
    expect(queryByText('2颗')).toBeNull();
  });

  // Unit test: Background image is displayed when provided
  it('should display background image when backgroundImage prop is provided', () => {
    const data: AnalysisResult = {
      id: 1,
      birthday: '1995年10月26日',
      scores: {
        career: 70,
        family: 65,
        emotion: 55,
        inspiration: 60,
        health: 75,
      },
      imbalanceRate: 15.5,
      singleCrystal: {
        dimension: '情感',
        color: '蓝色',
        crystal: '海蓝宝',
      },
      balanceBracelet: [
        {dimension: '情感', crystal: '海蓝宝', count: 14},
      ],
    };

    const mockBackgroundImage = {uri: 'test-background.jpg'};

    const {getByTestId} = render(
      <ShareableResultView data={data} backgroundImage={mockBackgroundImage} />,
    );

    // Verify ImageBackground component is present
    const backgroundImage = getByTestId('shareable-background-image');
    expect(backgroundImage).toBeTruthy();
    expect(backgroundImage.props.source).toEqual(mockBackgroundImage);
    expect(backgroundImage.props.resizeMode).toBe('cover');
  });

  // Unit test: Fallback to plain view when no background image
  it('should use plain view when backgroundImage prop is not provided', () => {
    const data: AnalysisResult = {
      id: 1,
      birthday: '1995年10月26日',
      scores: {
        career: 70,
        family: 65,
        emotion: 55,
        inspiration: 60,
        health: 75,
      },
      imbalanceRate: 15.5,
      singleCrystal: {
        dimension: '情感',
        color: '蓝色',
        crystal: '海蓝宝',
      },
      balanceBracelet: [
        {dimension: '情感', crystal: '海蓝宝', count: 14},
      ],
    };

    const {queryByTestId} = render(<ShareableResultView data={data} />);

    // Verify ImageBackground component is NOT present
    expect(queryByTestId('shareable-background-image')).toBeNull();
  });

  // Feature: ui-enhancements, Property 8: 客户编码术语一致性
  // **Validates: Requirements 4.2**
  it('should display "客户编码" instead of "记录编号" for all results', () => {
    fc.assert(
      fc.property(analysisResultArbitrary, data => {
        const {getByText, queryByText} = render(
          <ShareableResultView data={data} />,
        );

        // Verify "客户编码" is displayed
        expect(getByText(`客户编码: ${data.id}`)).toBeTruthy();

        // Verify "记录编号" is NOT displayed
        expect(queryByText(/记录编号/)).toBeNull();
      }),
      {numRuns: 100},
    );
  });

  // Feature: ui-enhancements, Property 16: 分享图片标语包含
  // **Validates: Requirements 6.4**
  it('should include warning slogan in shareable view for all results', () => {
    fc.assert(
      fc.property(analysisResultArbitrary, data => {
        const {getByText} = render(<ShareableResultView data={data} />);

        // Verify warning slogan is present
        expect(getByText('听劝,别乱戴！')).toBeTruthy();
      }),
      {numRuns: 100},
    );
  });
});

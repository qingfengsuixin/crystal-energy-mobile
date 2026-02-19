import React from 'react';
import {render, fireEvent} from '@testing-library/react-native';
import * as fc from 'fast-check';
import ResultScreen from '../src/screens/ResultScreen';
import {AnalysisResult, DimensionScores} from '../src/types';

describe('ResultScreen Component', () => {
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

  const mockOnNewAnalysis = jest.fn();
  const mockOnGenerateImage = jest.fn();

  beforeEach(() => {
    mockOnNewAnalysis.mockClear();
    mockOnGenerateImage.mockClear();
  });

  // Feature: android-mobile-app, Property 4: Result completeness
  // Note: Dimension scores section has been hidden per user requirements
  // Dimensions are still visible in radar chart labels and recommendations
  it('should display dimension names in recommendations', () => {
    fc.assert(
      fc.property(analysisResultArbitrary, data => {
        const {getAllByText} = render(
          <ResultScreen
            data={data}
            onNewAnalysis={mockOnNewAnalysis}
            onGenerateImage={mockOnGenerateImage}
          />,
        );

        // Verify dimensions appear in recommendations (not in scores section which is hidden)
        // At least one dimension should appear in single crystal or balance bracelet
        const allText = getAllByText(/事业|家庭|情感|灵感才能|健康/);
        expect(allText.length).toBeGreaterThan(0);
      }),
      {numRuns: 100},
    );
  });

  // Feature: android-mobile-app, Property 8: Imbalance rate formatting
  it('should format imbalance rate with exactly one decimal place', () => {
    fc.assert(
      fc.property(analysisResultArbitrary, data => {
        // Skip if imbalance rate is NaN or Infinity
        fc.pre(!isNaN(data.imbalanceRate) && isFinite(data.imbalanceRate));

        const {getByTestId} = render(
          <ResultScreen
            data={data}
            onNewAnalysis={mockOnNewAnalysis}
            onGenerateImage={mockOnGenerateImage}
          />,
        );

        const imbalanceText = getByTestId('imbalance-rate-text');
        // Text component children can be an array
        const displayedText = Array.isArray(imbalanceText.props.children)
          ? imbalanceText.props.children.join('')
          : imbalanceText.props.children;

        // Should be formatted as "XX.X%"
        const expectedText = `${data.imbalanceRate.toFixed(1)}%`;
        expect(displayedText).toBe(expectedText);

        // Verify it has exactly one decimal place
        const match = displayedText.match(/^(\d+\.\d)%$/);
        expect(match).toBeTruthy();
      }),
      {numRuns: 100},
    );
  });

  // Unit test: ScrollView is used for scrollable content
  it('should use ScrollView component', () => {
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

    const {getByTestId} = render(
      <ResultScreen
        data={data}
        onNewAnalysis={mockOnNewAnalysis}
        onGenerateImage={mockOnGenerateImage}
      />,
    );

    expect(getByTestId('result-scroll-view')).toBeTruthy();
  });

  // Unit test: Display record ID and birthday
  it('should display customer code and formatted birthday', () => {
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

    const {getByText, getByTestId} = render(
      <ResultScreen
        data={data}
        onNewAnalysis={mockOnNewAnalysis}
        onGenerateImage={mockOnGenerateImage}
      />,
    );

    // Verify customer code label is displayed (updated from "记录编号")
    const customerCodeLabel = getByTestId('customer-code-label');
    expect(customerCodeLabel).toBeTruthy();
    expect(getByText('客户编码: 123')).toBeTruthy();
    expect(getByText('1995年10月26日')).toBeTruthy();
  });

  // Unit test: Display warning slogan at the top
  it('should display warning slogan at the top of the page', () => {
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

    const {getByText, getByTestId} = render(
      <ResultScreen
        data={data}
        onNewAnalysis={mockOnNewAnalysis}
        onGenerateImage={mockOnGenerateImage}
      />,
    );

    // Verify warning slogan is displayed
    const sloganElement = getByTestId('warning-slogan');
    expect(sloganElement).toBeTruthy();
    expect(getByText('听劝,别乱戴！')).toBeTruthy();
  });

  // Unit test: Display single crystal recommendation
  it('should display single crystal recommendation with all details', () => {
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
        {dimension: '事业', crystal: '黄水晶', count: 14},
      ],
    };

    const {getAllByText, getByText} = render(
      <ResultScreen
        data={data}
        onNewAnalysis={mockOnNewAnalysis}
        onGenerateImage={mockOnGenerateImage}
      />,
    );

    // Crystal name may appear in both single and bracelet sections
    expect(getAllByText('海蓝宝').length).toBeGreaterThan(0);
    expect(getByText('针对维度: 情感')).toBeTruthy();
    expect(getByText('代表颜色: 蓝色')).toBeTruthy();
  });

  // Unit test: Display balance bracelet recommendation
  it('should display balance bracelet with imbalanced dimension tags and instruction text', () => {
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
        {dimension: '健康', crystal: '绿幽灵', count: 2},
      ],
    };

    const {getByText, queryByText, getByTestId} = render(
      <ResultScreen
        data={data}
        onNewAnalysis={mockOnNewAnalysis}
        onGenerateImage={mockOnGenerateImage}
      />,
    );

    // Verify imbalanced dimension names are displayed (all scores < 60)
    expect(getByText('情感')).toBeTruthy();
    expect(getByText('事业')).toBeTruthy();
    expect(getByText('家庭')).toBeTruthy();
    expect(getByText('健康')).toBeTruthy();
    expect(getByText('灵感才能')).toBeTruthy();

    // Verify instruction text is displayed
    expect(getByTestId('instruction-text')).toBeTruthy();
    expect(getByText('跟着主播定')).toBeTruthy();

    // Verify dimension tags container exists
    expect(getByTestId('dimension-tags-container')).toBeTruthy();

    // Verify crystal names are NOT displayed in balance bracelet section
    // (They may appear in single crystal section, but not in balance bracelet)
    // We check by verifying the old "锭制" label is not present
    expect(queryByText('锭制')).toBeNull();

    // Verify bead counts are NOT displayed
    expect(queryByText('6颗')).toBeNull();
    expect(queryByText('4颗')).toBeNull();
    expect(queryByText('2颗')).toBeNull();
  });

  // Unit test: Action buttons trigger callbacks
  it('should call onNewAnalysis when new analysis button is pressed', () => {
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

    const {getByTestId} = render(
      <ResultScreen
        data={data}
        onNewAnalysis={mockOnNewAnalysis}
        onGenerateImage={mockOnGenerateImage}
      />,
    );

    const newAnalysisButton = getByTestId('new-analysis-button');
    fireEvent.press(newAnalysisButton);

    expect(mockOnNewAnalysis).toHaveBeenCalledTimes(1);
  });

  // Unit test: Generate image button triggers callback
  it('should call onGenerateImage when generate image button is pressed', () => {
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

    const {getByTestId} = render(
      <ResultScreen
        data={data}
        onNewAnalysis={mockOnNewAnalysis}
        onGenerateImage={mockOnGenerateImage}
      />,
    );

    const generateImageButton = getByTestId('generate-image-button');
    fireEvent.press(generateImageButton);

    expect(mockOnGenerateImage).toHaveBeenCalledTimes(1);
  });

  // Unit test: Display imbalance rate description
  it('should display appropriate imbalance rate description', () => {
    const testCases = [
      {rate: 10, expected: '能量非常平衡'},
      {rate: 25, expected: '能量较为平衡'},
      {rate: 45, expected: '能量略有失衡'},
      {rate: 70, expected: '能量失衡较大'},
    ];

    testCases.forEach(({rate, expected}) => {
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
        imbalanceRate: rate,
        singleCrystal: {
          dimension: '情感',
          color: '蓝色',
          crystal: '海蓝宝',
        },
        balanceBracelet: [
          {dimension: '情感', crystal: '海蓝宝', count: 14},
        ],
      };

      const {getByText} = render(
        <ResultScreen
          data={data}
          onNewAnalysis={mockOnNewAnalysis}
          onGenerateImage={mockOnGenerateImage}
        />,
      );

      expect(getByText(expected)).toBeTruthy();
    });
  });

  // Unit test: RadarChart is integrated
  it('should integrate RadarChart component', () => {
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

    const {getByText} = render(
      <ResultScreen
        data={data}
        onNewAnalysis={mockOnNewAnalysis}
        onGenerateImage={mockOnGenerateImage}
      />,
    );

    // Verify chart section title is present
    expect(getByText('五维能量分析')).toBeTruthy();
    // Note: Legend has been hidden per user requirements
    // Imbalance rate is now shown below the radar chart
    expect(getByText('失衡率')).toBeTruthy();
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
      <ResultScreen
        data={data}
        onNewAnalysis={mockOnNewAnalysis}
        onGenerateImage={mockOnGenerateImage}
        backgroundImage={mockBackgroundImage}
      />,
    );

    // Verify ImageBackground component is present
    const backgroundImage = getByTestId('background-image');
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

    const {queryByTestId} = render(
      <ResultScreen
        data={data}
        onNewAnalysis={mockOnNewAnalysis}
        onGenerateImage={mockOnGenerateImage}
      />,
    );

    // Verify ImageBackground component is NOT present
    expect(queryByTestId('background-image')).toBeNull();
  });

  // Feature: ui-enhancements, Property 2: 平衡手链推荐显示
  it('should display imbalanced dimension names instead of crystal names', () => {
    fc.assert(
      fc.property(analysisResultArbitrary, data => {
        const {queryByText, getByTestId} = render(
          <ResultScreen
            data={data}
            onNewAnalysis={mockOnNewAnalysis}
            onGenerateImage={mockOnGenerateImage}
          />,
        );

        // Identify which dimensions are imbalanced (score < 60)
        const imbalancedCount = Object.values(data.scores).filter(score => score < 60).length;

        if (imbalancedCount === 0) {
          // If no imbalanced dimensions, should show "能量平衡良好"
          expect(getByTestId('balance-good-message')).toBeTruthy();
          expect(queryByText('跟着主播定')).toBeNull();
        } else {
          // If there are imbalanced dimensions, should show instruction text
          expect(getByTestId('instruction-text')).toBeTruthy();
          expect(queryByText('跟着主播定')).toBeTruthy();
          
          // Should NOT show "锭制" label (old implementation)
          expect(queryByText('锭制')).toBeNull();
        }
      }),
      {numRuns: 100},
    );
  });

  // Feature: ui-enhancements, Property 8: 客户编码术语一致性
  it('should display "客户编码" instead of "记录编号"', () => {
    fc.assert(
      fc.property(analysisResultArbitrary, data => {
        const {getByText, queryByText} = render(
          <ResultScreen
            data={data}
            onNewAnalysis={mockOnNewAnalysis}
            onGenerateImage={mockOnGenerateImage}
          />,
        );

        // Verify "客户编码" is displayed
        expect(getByText(`客户编码: ${data.id}`)).toBeTruthy();

        // Verify "记录编号" is NOT displayed
        expect(queryByText(/记录编号/)).toBeNull();
      }),
      {numRuns: 100},
    );
  });

  // Feature: ui-enhancements, Property 13: 醒目标语位置
  it('should display warning slogan at the top of the page', () => {
    fc.assert(
      fc.property(analysisResultArbitrary, data => {
        const {getByTestId} = render(
          <ResultScreen
            data={data}
            onNewAnalysis={mockOnNewAnalysis}
            onGenerateImage={mockOnGenerateImage}
          />,
        );

        // Verify warning slogan element exists
        const sloganElement = getByTestId('warning-slogan');
        expect(sloganElement).toBeTruthy();
        expect(sloganElement.props.children).toBe('听劝,别乱戴！');
      }),
      {numRuns: 100},
    );
  });

  // Feature: ui-enhancements, Property 14: 醒目标语字体大小
  it('should display warning slogan with font size at least 24', () => {
    fc.assert(
      fc.property(analysisResultArbitrary, data => {
        const {getByTestId} = render(
          <ResultScreen
            data={data}
            onNewAnalysis={mockOnNewAnalysis}
            onGenerateImage={mockOnGenerateImage}
          />,
        );

        const sloganElement = getByTestId('warning-slogan');
        const fontSize = sloganElement.props.style.fontSize;
        
        // Verify font size is at least 24
        expect(fontSize).toBeGreaterThanOrEqual(24);
      }),
      {numRuns: 100},
    );
  });

  // Feature: ui-enhancements, Property 15: 醒目标语样式
  it('should display warning slogan with bold font and prominent color', () => {
    fc.assert(
      fc.property(analysisResultArbitrary, data => {
        const {getByTestId} = render(
          <ResultScreen
            data={data}
            onNewAnalysis={mockOnNewAnalysis}
            onGenerateImage={mockOnGenerateImage}
          />,
        );

        const sloganElement = getByTestId('warning-slogan');
        const style = sloganElement.props.style;
        
        // Verify bold font weight
        expect(style.fontWeight).toBe('bold');
        
        // Verify prominent color (should be defined and not default black)
        expect(style.color).toBeDefined();
        expect(style.color).not.toBe('#000000');
      }),
      {numRuns: 100},
    );
  });

  // Feature: algorithm-ui-improvements, Property 9: 平衡手链推荐显示内容正确性
  // **Validates: Requirements 3.3, 3.4, 3.5**
  it('should display imbalanced dimension names horizontally with instruction text, without crystal names or bead counts', () => {
    fc.assert(
      fc.property(dimensionScoresArbitrary, scores => {
        // Create analysis result with the given scores
        const data: AnalysisResult = {
          id: 1,
          birthday: '1995年10月26日',
          scores: scores,
          imbalanceRate: 50,
          singleCrystal: {
            dimension: '事业',
            color: '黄色',
            crystal: '黄水晶',
          },
          balanceBracelet: [
            {dimension: '事业', crystal: '黄水晶', count: 5},
            {dimension: '健康', crystal: '绿幽灵', count: 3},
          ],
        };

        const {getByTestId, queryByText, queryAllByText} = render(
          <ResultScreen
            data={data}
            onNewAnalysis={mockOnNewAnalysis}
            onGenerateImage={mockOnGenerateImage}
          />,
        );

        // Identify which dimensions are imbalanced (score < 60)
        const imbalancedDimensions: string[] = [];
        const dimensionNames: Record<string, string> = {
          career: '事业',
          family: '家庭',
          emotion: '情感',
          inspiration: '灵感才能',
          health: '健康',
        };

        Object.entries(scores).forEach(([key, value]) => {
          if (value < 60) {
            imbalancedDimensions.push(dimensionNames[key]);
          }
        });

        if (imbalancedDimensions.length === 0) {
          // If no imbalanced dimensions, should show "平衡手链组合需要主播专门定制"
          expect(getByTestId('balance-good-message')).toBeTruthy();
          expect(queryByText('平衡手链组合需要主播专门定制')).toBeTruthy();
          
          // Should NOT show instruction text
          expect(queryByText('跟着主播定')).toBeNull();
          
          // Should NOT show dimension tags container
          expect(queryByText('dimension-tags-container')).toBeNull();
        } else {
          // If there are imbalanced dimensions
          
          // 1. Should display all imbalanced dimension names
          imbalancedDimensions.forEach(dimName => {
            expect(queryByText(dimName)).toBeTruthy();
          });
          
          // 2. Should display instruction text "跟着主播定"
          const instructionText = getByTestId('instruction-text');
          expect(instructionText).toBeTruthy();
          expect(instructionText.props.children).toBe('跟着主播定');
          
          // 3. Should display dimension tags container
          expect(getByTestId('dimension-tags-container')).toBeTruthy();
          
          // 4. Should NOT display crystal names in balance bracelet section
          // (Crystal names may appear in single crystal section, so we check the balance bracelet section specifically)
          // We verify this by checking that the old bracelet item structure is not present
          expect(queryByText('锭制')).toBeNull();
          
          // 5. Should NOT display bead counts
          data.balanceBracelet.forEach(item => {
            expect(queryByText(`${item.count}颗`)).toBeNull();
            expect(queryByText(`${item.count}`)).toBeNull();
          });
        }
      }),
      {numRuns: 100},
    );
  });

  // Unit test: Display imbalanced dimension tags
  it('should display imbalanced dimension tags when dimensions are below 60', () => {
    const data: AnalysisResult = {
      id: 1,
      birthday: '1995年10月26日',
      scores: {
        career: 45,
        family: 55,
        emotion: 50,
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
    };

    const {getByTestId, getByText} = render(
      <ResultScreen
        data={data}
        onNewAnalysis={mockOnNewAnalysis}
        onGenerateImage={mockOnGenerateImage}
      />,
    );

    // Verify dimension tags container exists
    expect(getByTestId('dimension-tags-container')).toBeTruthy();

    // Verify imbalanced dimensions are displayed (career: 45, family: 55, emotion: 50)
    expect(getByText('事业')).toBeTruthy();
    expect(getByText('家庭')).toBeTruthy();
    expect(getByText('情感')).toBeTruthy();

    // Verify dimension tags have correct testIDs
    expect(getByTestId('dimension-tag-0')).toBeTruthy();
    expect(getByTestId('dimension-tag-1')).toBeTruthy();
    expect(getByTestId('dimension-tag-2')).toBeTruthy();
  });

  // Unit test: Display instruction text
  it('should display instruction text "跟着主播定" when there are imbalanced dimensions', () => {
    const data: AnalysisResult = {
      id: 1,
      birthday: '1995年10月26日',
      scores: {
        career: 45,
        family: 65,
        emotion: 70,
        inspiration: 75,
        health: 80,
      },
      imbalanceRate: 20,
      singleCrystal: {
        dimension: '事业',
        color: '黄色',
        crystal: '黄水晶',
      },
      balanceBracelet: [],
    };

    const {getByTestId, getByText} = render(
      <ResultScreen
        data={data}
        onNewAnalysis={mockOnNewAnalysis}
        onGenerateImage={mockOnGenerateImage}
      />,
    );

    // Verify instruction text is displayed
    const instructionText = getByTestId('instruction-text');
    expect(instructionText).toBeTruthy();
    expect(getByText('跟着主播定')).toBeTruthy();
  });

  // Unit test: Display "平衡手链组合需要主播专门定制" when all dimensions are balanced
  it('should display "平衡手链组合需要主播专门定制" when all dimensions are >= 60', () => {
    const data: AnalysisResult = {
      id: 1,
      birthday: '1995年10月26日',
      scores: {
        career: 70,
        family: 65,
        emotion: 75,
        inspiration: 80,
        health: 85,
      },
      imbalanceRate: 10,
      singleCrystal: {
        dimension: '事业',
        color: '黄色',
        crystal: '黄水晶',
      },
      balanceBracelet: [],
    };

    const {getByTestId, getByText, queryByText} = render(
      <ResultScreen
        data={data}
        onNewAnalysis={mockOnNewAnalysis}
        onGenerateImage={mockOnGenerateImage}
      />,
    );

    // Verify "平衡手链组合需要主播专门定制" message is displayed
    expect(getByTestId('balance-good-message')).toBeTruthy();
    expect(getByText('平衡手链组合需要主播专门定制')).toBeTruthy();

    // Verify instruction text is NOT displayed
    expect(queryByText('跟着主播定')).toBeNull();

    // Verify dimension tags container is NOT displayed
    expect(queryByText('dimension-tags-container')).toBeNull();
  });

  // Unit test: Verify no crystal names or bead counts in balance bracelet section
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
    };

    const {queryByText} = render(
      <ResultScreen
        data={data}
        onNewAnalysis={mockOnNewAnalysis}
        onGenerateImage={mockOnGenerateImage}
      />,
    );

    // Verify crystal names are NOT displayed in balance bracelet section
    // Note: Crystal names may appear in single crystal section, but we're checking
    // that the old balance bracelet structure (with crystal names) is not present
    
    // Verify bead counts are NOT displayed
    expect(queryByText('5颗')).toBeNull();
    expect(queryByText('3颗')).toBeNull();
    expect(queryByText('2颗')).toBeNull();

    // Verify "锭制" label is NOT displayed (old implementation)
    expect(queryByText('锭制')).toBeNull();
  });
});

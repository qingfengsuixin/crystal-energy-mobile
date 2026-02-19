/**
 * 雷达图组件 - RadarChart
 * 
 * 【小白解释】
 * 这个组件负责绘制那个"蜘蛛网"形状的图表，用来展示五维能量分布。
 * 
 * 【图表结构】
 * - 五个角代表五个维度（事业、家庭、情感、灵感才能、健康）
 * - 灰色区域是基准线（60分）
 * - 紫色区域是用户的实际得分
 * - 紫色区域越大，说明该维度得分越高
 * 
 * 【技术说明】
 * 使用 react-native-svg 库绘制矢量图形
 */

import React, {useMemo} from 'react';
import {View, StyleSheet, Text} from 'react-native';
import Svg, {Polygon, Line, Circle, Text as SvgText} from 'react-native-svg';
import {DimensionScores} from '../types';
import {
  DIMENSION_NAMES,
  RADAR_COLORS,
  LABEL_TEXTS,
  RADAR_SIDE_LABEL_FONT_SIZE,
} from '../utils/constants';

// ============================================
// 组件属性接口
// ============================================
interface RadarChartProps {
  scores: DimensionScores;     // 五维得分数据
  baseline: number;            // 基准线分数（通常是60）
  width: number;               // 图表宽度
  height: number;              // 图表高度
  baselineColor?: {            // 可选：标准值颜色配置
    fill: string;
    stroke: string;
    strokeWidth: number;
  };
  userScoreColor?: {           // 可选：客户值颜色配置
    fill: string;
    stroke: string;
    strokeWidth: number;
  };
  showSideLabels?: boolean;    // 可选：是否显示侧边文字（默认true）
}

const RadarChart: React.FC<RadarChartProps> = ({
  scores,
  baseline,
  width,
  height,
  baselineColor = RADAR_COLORS.BASELINE,      // 使用新的淡橙色配色
  userScoreColor = RADAR_COLORS.USER_SCORE,   // 使用新的蓝紫色配色
  showSideLabels = true,                       // 默认显示侧边文字
}) => {
  // 安全检查：确保 scores 存在
  if (!scores) {
    return (
      <View style={styles.container}>
        <Text style={styles.legendText}>加载中...</Text>
      </View>
    );
  }

  // ============================================
  // 计算图表基本参数
  // ============================================
  const centerX = width / 2;   // 图表中心X坐标
  const centerY = height / 2;  // 图表中心Y坐标
  const radius = Math.min(width, height) / 2 - 50;  // 图表半径（留出标签空间）
  const maxScore = 100;        // 最高分数（用于计算比例）

  // 定义五个维度的顺序（顺时针排列）
  const dimensions: Array<keyof DimensionScores> = [
    'career',      // 事业（顶部）
    'family',      // 家庭
    'emotion',     // 情感
    'inspiration', // 灵感才能
    'health',      // 健康
  ];

  // ============================================
  // 辅助函数：计算角度
  // ============================================
  /**
   * 计算每个维度对应的角度
   * 
   * 【原理】把360度平均分成5份，每份72度
   * 【起点】从顶部开始（-90度），顺时针排列
   */
  const getAngle = (index: number): number => {
    return (index * 2 * Math.PI) / 5 - Math.PI / 2;
  };

  // ============================================
  // 辅助函数：计算坐标点
  // ============================================
  /**
   * 根据维度索引和分数值，计算在图表上的坐标
   * 
   * 【输入】
   * - index: 维度索引（0-4）
   * - value: 分数值（0-100）
   * 
   * 【输出】{ x, y } 坐标对象
   */
  const getPoint = (
    index: number,
    value: number,
  ): {x: number; y: number} => {
    const angle = getAngle(index);
    // 根据分数计算距离中心的距离
    const distance = (value / maxScore) * radius;
    return {
      x: centerX + distance * Math.cos(angle),
      y: centerY + distance * Math.sin(angle),
    };
  };

  // ============================================
  // 使用 useMemo 缓存计算结果
  // ============================================
  /**
   * 【性能优化】
   * useMemo 会缓存计算结果，只有当依赖项变化时才重新计算。
   * 这样可以避免每次渲染都重复计算图表数据。
   * 
   * 【优化效果】
   * - 减少不必要的几何计算
   * - 避免重复的坐标转换
   * - 提升组件渲染性能
   */
  const chartData = useMemo(() => {
    // ---------- 用户得分多边形 ----------
    // 把五个维度的得分连成一个多边形
    const userPoints = dimensions
      .map((dim, index) => {
        const score = scores[dim] ?? 0;
        const point = getPoint(index, score);
        return `${point.x},${point.y}`;
      })
      .join(' ');

    // ---------- 基准线多边形 ----------
    // 60分的基准线，形成一个正五边形
    const baselinePoints = dimensions
      .map((_, index) => {
        const point = getPoint(index, baseline);
        return `${point.x},${point.y}`;
      })
      .join(' ');

    // ---------- 网格线（同心五边形）----------
    // 20、40、60、80、100 五个等级的网格
    const gridLevels = [20, 40, 60, 80, 100];
    const gridPolygons = gridLevels.map(level => {
      const points = dimensions
        .map((_, index) => {
          const point = getPoint(index, level);
          return `${point.x},${point.y}`;
        })
        .join(' ');
      return points;
    });

    // ---------- 轴线（从中心到各顶点）----------
    const axisLines = dimensions.map((_, index) => {
      const endPoint = getPoint(index, maxScore);
      return {
        x1: centerX,
        y1: centerY,
        x2: endPoint.x,
        y2: endPoint.y,
      };
    });

    // ---------- 维度标签位置 ----------
    const labelDistance = radius + 35; // 标签距离中心的距离
    const labels = dimensions.map((dim, index) => {
      const angle = getAngle(index);
      const x = centerX + labelDistance * Math.cos(angle);
      const y = centerY + labelDistance * Math.sin(angle);
      return {
        x,
        y,
        text: DIMENSION_NAMES[dim] ?? dim, // 中文名称，fallback 到英文
      };
    });

    // ---------- 用户得分点 ----------
    const scorePoints = dimensions.map((dim, index) => {
      const score = scores[dim] ?? 0;
      const point = getPoint(index, score);
      return {x: point.x, y: point.y};
    });

    return {
      userPoints,
      baselinePoints,
      gridPolygons,
      axisLines,
      labels,
      scorePoints,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scores, baseline, width, height]);

  // 解构计算结果
  const {
    userPoints,
    baselinePoints,
    gridPolygons,
    axisLines,
    labels,
    scorePoints,
  } = chartData;

  // ============================================
  // 渲染图表
  // ============================================
  return (
    <View style={styles.container}>
      <Svg width={width} height={height}>
        {gridPolygons.map((points: string, index: number) => (
          <Polygon
            key={`grid-${index}`}
            points={points}
            fill="none"
            stroke="#e0e0e0"
            strokeWidth="1"
          />
        ))}
        {axisLines.map(
          (
            line: {x1: number; y1: number; x2: number; y2: number},
            index: number,
          ) => (
            <Line
              key={`axis-${index}`}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke="#e0e0e0"
              strokeWidth="1"
            />
          ),
        )}
        <Polygon
          points={baselinePoints}
          fill={baselineColor.fill}
          stroke={baselineColor.stroke}
          strokeWidth={baselineColor.strokeWidth}
        />
        <Polygon
          points={userPoints}
          fill={userScoreColor.fill}
          stroke={userScoreColor.stroke}
          strokeWidth={userScoreColor.strokeWidth}
        />
        {scorePoints.map((point: {x: number; y: number}, index: number) => (
          <Circle
            key={`point-${index}`}
            cx={point.x}
            cy={point.y}
            r="4"
            fill={userScoreColor.stroke}
          />
        ))}
        {labels.map(
          (label: {x: number; y: number; text: string}, index: number) => (
            <SvgText
              key={`label-${index}`}
              x={label.x}
              y={label.y}
              fontSize="14"
              fill="#333333"
              textAnchor="middle"
              alignmentBaseline="middle"
              testID={`dimension-label-${dimensions[index]}`}>
              {String(label.text || '')}
            </SvgText>
          ),
        )}
        
        {/* 侧边垂直文字 */}
        {showSideLabels && (
          <>
            {/* 左侧"水晶"文字 - 垂直排列 */}
            {LABEL_TEXTS.RADAR_LEFT_LABEL.split('').map((char, index) => (
              <SvgText
                key={`left-char-${index}`}
                x={15}
                y={centerY - 20 + index * 40}
                fontSize={RADAR_SIDE_LABEL_FONT_SIZE}
                fill="#FFFFFF"
                fontWeight="bold"
                textAnchor="middle"
                alignmentBaseline="middle"
                testID={`left-side-label-${index}`}>
                {char}
              </SvgText>
            ))}
            
            {/* 右侧"推荐"文字 - 垂直排列 */}
            {LABEL_TEXTS.RADAR_RIGHT_LABEL.split('').map((char, index) => (
              <SvgText
                key={`right-char-${index}`}
                x={width - 15}
                y={centerY - 20 + index * 40}
                fontSize={RADAR_SIDE_LABEL_FONT_SIZE}
                fill="#FFFFFF"
                fontWeight="bold"
                textAnchor="middle"
                alignmentBaseline="middle"
                testID={`right-side-label-${index}`}>
                {char}
              </SvgText>
            ))}
          </>
        )}
      </Svg>
      {/* 图例已隐藏 - 根据用户需求移除颜色描述 */}
    </View>
  );
};

// ============================================
// 样式定义
// ============================================
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  legend: {
    flexDirection: 'row',      // 水平排列
    justifyContent: 'center',
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 2,           // 小圆角
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
    color: '#333333',
  },
});

// 使用 React.memo 优化性能
// 只有当 props 变化时才重新渲染
// 【性能优化说明】
// - 避免父组件重渲染时不必要的子组件渲染
// - 配合 useMemo 实现最佳性能
// - 特别适合复杂的 SVG 图表组件
export default React.memo(RadarChart);

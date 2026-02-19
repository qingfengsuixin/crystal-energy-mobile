/**
 * 结果界面组件 - ResultScreen
 * 
 * 【小白解释】
 * 这是显示分析结果的页面，包含：
 * 1. 记录编号和生日信息
 * 2. 五维能量雷达图
 * 3. 各维度得分列表
 * 4. 失衡率显示（带进度条）
 * 5. 单一水晶推荐
 * 6. 平衡手串推荐
 * 7. 操作按钮（生成图片、新建分析）
 * 
 * 【性能优化】
 * - 使用 React.memo 避免不必要的重渲染
 * - 使用 useMemo 缓存计算结果
 */

import React, {useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ImageBackground,
  ImageRequireSource,
} from 'react-native';
import {AnalysisResult} from '../types';
import {RadarChart} from '../components';
import {LABEL_TEXTS, SLOGAN_STYLE, BALANCE_BRACELET_INSTRUCTION} from '../utils/constants';
import {recommenderService} from '../services';

// ============================================
// 组件属性接口
// ============================================
interface ResultScreenProps {
  data: AnalysisResult;           // 分析结果数据
  onNewAnalysis: () => void;      // 新建分析回调
  onGenerateImage: () => void;    // 生成图片回调
  backgroundImage?: ImageRequireSource; // 可选的背景图资源
}

const ResultScreen: React.FC<ResultScreenProps> = ({
  data,
  onNewAnalysis,
  onGenerateImage,
  backgroundImage,
}) => {
  // 获取屏幕宽度，用于计算雷达图大小
  const screenWidth = Dimensions.get('window').width;
  
  // 【性能优化】使用 useMemo 缓存雷达图大小计算
  // 避免每次渲染都重新计算
  // 缩小雷达图尺寸，让侧边文字显示在背景上
  const chartSize = useMemo(
    () => Math.min(screenWidth - 120, 280),
    [screenWidth]
  );

  // 内容组件
  const content = (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.contentContainer}
      testID="result-scroll-view">
      
      {/* ========== 醒目标语 ========== */}
      <View style={styles.sloganSection}>
        <Text style={styles.sloganText} testID="warning-slogan">
          {LABEL_TEXTS.WARNING_SLOGAN}
        </Text>
      </View>

      {/* ========== 头部信息（客户编码和生日）========== */}
      <View style={styles.header}>
        <Text style={styles.recordId} testID="customer-code-label">
          {LABEL_TEXTS.RECORD_ID}: {data.id}
        </Text>
        <Text style={styles.birthday}>{data.birthday}</Text>
      </View>

      {/* ========== 雷达图区域（带侧边文字）========== */}
      <View style={styles.chartWrapper}>
        {/* 左侧"水晶"文字 - 垂直排列 */}
        <View style={styles.leftLabel}>
          {LABEL_TEXTS.RADAR_LEFT_LABEL.split('').map((char, index) => (
            <Text key={index} style={styles.sideLabelText}>
              {char}
            </Text>
          ))}
        </View>

        {/* 中间雷达图容器 */}
        <View style={styles.chartSection}>
          <Text style={styles.sectionTitle}>五维能量分析</Text>
          <RadarChart
            scores={data.scores}
            baseline={60}
            width={chartSize}
            height={chartSize}
            showSideLabels={false}
          />
          {/* 失衡率信息 - 移到雷达图下方，替代原来的颜色描述 */}
          <View style={styles.imbalanceInChart}>
            <Text style={styles.imbalanceLabel}>失衡率</Text>
            <Text style={styles.imbalanceValue} testID="imbalance-rate-text">
              {data.imbalanceRate.toFixed(1)}%
            </Text>
            <Text style={styles.imbalanceDesc}>
              {data.imbalanceRate < 20
                ? '能量非常平衡'
                : data.imbalanceRate < 40
                ? '能量较为平衡'
                : data.imbalanceRate < 60
                ? '能量略有失衡'
                : '能量失衡较大'}
            </Text>
          </View>
        </View>

        {/* 右侧"推荐"文字 - 垂直排列 */}
        <View style={styles.rightLabel}>
          {LABEL_TEXTS.RADAR_RIGHT_LABEL.split('').map((char, index) => (
            <Text key={index} style={styles.sideLabelText}>
              {char}
            </Text>
          ))}
        </View>
      </View>

      {/* 各维度得分列表 - 已隐藏 */}
      {/* 失衡率显示 - 已移到雷达图下方 */}

      {/* ========== 单一水晶推荐 ========== */}
      <View style={styles.recommendationSection}>
        <Text style={styles.sectionTitle}>单一水晶推荐</Text>
        <View style={styles.crystalCard}>
          <View style={styles.crystalInfo}>
            {/* 水晶名称 */}
            <Text style={styles.crystalName}>{data.singleCrystal.crystal}</Text>
            {/* 针对的维度 */}
            <Text style={styles.crystalDimension}>
              针对维度: {data.singleCrystal.dimension}
            </Text>
            {/* 代表颜色 */}
            <Text style={styles.crystalColor}>
              代表颜色: {data.singleCrystal.color}
            </Text>
          </View>
        </View>
      </View>

      {/* ========== 平衡手链推荐 ========== */}
      <View style={styles.recommendationSection}>
        <Text style={styles.sectionTitle}>平衡手链推荐</Text>
        {(() => {
          // 获取失衡属性列表
          const imbalancedDimensions = recommenderService.getImbalancedDimensions(data.scores);
          
          // 如果没有失衡属性，显示平衡手链定制提示
          if (imbalancedDimensions.length === 0) {
            return (
              <View style={styles.balanceGoodContainer}>
                <Text style={styles.balanceGoodText} testID="balance-good-message">
                  {LABEL_TEXTS.BALANCE_GOOD_MESSAGE}
                </Text>
              </View>
            );
          }
          
          // 显示失衡属性标签和固定文字
          return (
            <>
              {/* 失衡属性标签 - 横向排列 */}
              <View style={styles.dimensionTags} testID="dimension-tags-container">
                {imbalancedDimensions.map((dim, index) => (
                  <View key={dim.dimension} style={styles.dimensionTag} testID={`dimension-tag-${index}`}>
                    <Text style={styles.dimensionTagText}>
                      {dim.dimensionName}
                    </Text>
                  </View>
                ))}
              </View>
              
              {/* 固定指导文字 */}
              <Text style={styles.instructionText} testID="instruction-text">
                {BALANCE_BRACELET_INSTRUCTION}
              </Text>
            </>
          );
        })()}
      </View>

      {/* ========== 操作按钮 ========== */}
      <View style={styles.actionButtons}>
        {/* 生成分享图片按钮 */}
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={onGenerateImage}
          testID="generate-image-button">
          <Text style={styles.primaryButtonText}>生成分享图片</Text>
        </TouchableOpacity>
        {/* 新建分析按钮 */}
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={onNewAnalysis}
          testID="new-analysis-button">
          <Text style={styles.secondaryButtonText}>新建分析</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  // 如果提供了背景图，使用 ImageBackground 包裹内容
  // 否则使用普通 View（降级方案）
  if (backgroundImage) {
    return (
      <ImageBackground
        source={backgroundImage}
        style={styles.container}
        resizeMode="cover"
        testID="background-image"
        // 性能优化：使用 defaultSource 提供占位图，提升加载体验
        defaultSource={backgroundImage}>
        {content}
      </ImageBackground>
    );
  }

  return <View style={styles.container}>{content}</View>;
};

// 【性能优化】使用 React.memo 避免不必要的重渲染
// 只有当 props 变化时才重新渲染组件
const MemoizedResultScreen = React.memo(ResultScreen);

// ============================================
// 样式定义
// ============================================
const styles = StyleSheet.create({
  // 主容器（用于背景图或纯色背景）
  container: {
    flex: 1,
  },
  // ScrollView 样式
  scrollView: {
    flex: 1,
  },
  // 内容容器
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  // 醒目标语区域
  sloganSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 20,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#D32F2F',
  },
  // 醒目标语文字
  sloganText: {
    fontSize: SLOGAN_STYLE.fontSize,
    fontWeight: SLOGAN_STYLE.fontWeight,
    color: SLOGAN_STYLE.color,
    textAlign: SLOGAN_STYLE.textAlign,
  },
  // 头部区域
  header: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  // 雷达图外层包装容器（包含侧边文字）
  chartWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  // 左侧标签
  leftLabel: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  // 右侧标签
  rightLabel: {
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  // 侧边标签文字样式
  sideLabelText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginVertical: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 2,
  },
  // 记录编号
  recordId: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 8,
  },
  // 生日显示
  birthday: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
  },
  // 雷达图区域
  chartSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  // 失衡率信息（在雷达图内）
  imbalanceInChart: {
    marginTop: 16,
    alignItems: 'center',
  },
  // 失衡率标签
  imbalanceLabel: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 8,
  },
  // 失衡率数值
  imbalanceValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#667eea',
    marginBottom: 4,
  },
  // 失衡率描述
  imbalanceDesc: {
    fontSize: 14,
    color: '#666666',
  },
  // 区块标题
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 16,
  },
  // 得分区域
  scoresSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  // 得分列表
  scoresList: {
    // 使用 marginBottom 替代 gap
  },
  // 单个得分项
  scoreItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  // 维度名称
  scoreName: {
    fontSize: 16,
    color: '#333333',
  },
  // 得分数值
  scoreValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#667eea',
  },
  // 失衡率区域
  imbalanceSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  // 失衡率内容
  imbalanceContent: {
    alignItems: 'center',
  },
  // 失衡率数值
  imbalanceRate: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#667eea',
    marginBottom: 16,
  },
  // 进度条容器
  progressBarContainer: {
    width: '100%',
    height: 12,
    backgroundColor: '#e0e0e0',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 12,
  },
  // 进度条填充
  progressBar: {
    height: '100%',
    backgroundColor: '#667eea',
    borderRadius: 6,
  },
  // 失衡描述
  imbalanceDescription: {
    fontSize: 16,
    color: '#666666',
  },
  // 推荐区域
  recommendationSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  // 水晶卡片
  crystalCard: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#667eea',
  },
  // 水晶信息
  crystalInfo: {
    // 子元素使用 marginBottom
  },
  // 水晶名称
  crystalName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  // 水晶维度
  crystalDimension: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 8,
  },
  // 水晶颜色
  crystalColor: {
    fontSize: 16,
    color: '#666666',
  },
  // 失衡属性标签容器 - 横向排列
  dimensionTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 16,
  },
  // 单个失衡属性标签
  dimensionTag: {
    backgroundColor: '#E8EAF6',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    margin: 4,
  },
  // 失衡属性标签文字
  dimensionTagText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#667eea',
  },
  // 固定指导文字
  instructionText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    marginTop: 8,
  },
  // 能量平衡良好容器
  balanceGoodContainer: {
    padding: 16,
    alignItems: 'center',
  },
  // 能量平衡良好文字
  balanceGoodText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  // 操作按钮区域
  actionButtons: {
    marginTop: 8,
  },
  // 按钮基础样式
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    minHeight: 56,
    justifyContent: 'center',
    marginBottom: 12,
  },
  // 主按钮
  primaryButton: {
    backgroundColor: '#667eea',
  },
  // 主按钮文字
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  // 次按钮
  secondaryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderWidth: 2,
    borderColor: '#667eea',
  },
  // 次按钮文字
  secondaryButtonText: {
    color: '#667eea',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default MemoizedResultScreen;

/**
 * 可分享结果视图组件 - ShareableResultView
 * 
 * 【小白解释】
 * 这个组件是专门用来生成分享图片的"模板"。
 * 它和 ResultScreen 显示的内容类似，但是：
 * 1. 布局更紧凑，适合生成图片
 * 2. 包含标题和页脚，看起来更完整
 * 3. 使用 ViewShot 组件包裹，可以截图
 * 
 * 【技术说明】
 * forwardRef 让父组件可以获取到 ViewShot 的引用，
 * 从而调用截图功能。
 * 
 * 【性能优化】
 * - 使用 useMemo 缓存计算结果
 * - 使用 React.memo 包裹导出，避免不必要的重渲染
 */

import React, {forwardRef, useMemo} from 'react';
import {View, Text, StyleSheet, Dimensions, ImageBackground, ImageRequireSource} from 'react-native';
import ViewShot from 'react-native-view-shot';
import {AnalysisResult} from '../types';
import RadarChart from './RadarChart';
import {LABEL_TEXTS, SLOGAN_STYLE} from '../utils/constants';
import {recommenderService} from '../services';

// ============================================
// 组件属性接口
// ============================================
interface ShareableResultViewProps {
  data: AnalysisResult;  // 分析结果数据
  backgroundImage?: ImageRequireSource; // 可选的背景图资源
}

/**
 * 使用 forwardRef 转发引用
 * 这样父组件可以通过 ref 访问 ViewShot 组件
 */
const ShareableResultView = forwardRef<ViewShot, ShareableResultViewProps>(
  ({data, backgroundImage}, ref) => {
    // 【性能优化】使用 useMemo 缓存雷达图大小计算
    const screenWidth = Dimensions.get('window').width;
    const chartSize = useMemo(
      () => Math.min(screenWidth - 100, 260),
      [screenWidth]
    );

    // 安全检查：确保数据存在
    if (!data || !data.scores || !data.singleCrystal || !data.balanceBracelet) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>数据加载中...</Text>
        </View>
      );
    }

    // 内容组件
    const content = (
      <View style={styles.contentWrapper}>
        <View style={styles.sloganSection}>
          <Text style={styles.sloganText}>{LABEL_TEXTS.WARNING_SLOGAN}</Text>
        </View>
        <View style={styles.header}>
          <Text style={styles.title}>五维能量水晶分析</Text>
          <Text style={styles.subtitle}>Crystal Energy Analysis</Text>
        </View>
        <View style={styles.infoSection}>
          <Text style={styles.recordId}>{`${LABEL_TEXTS.RECORD_ID}: ${data.id ?? '-'}`}</Text>
          <Text style={styles.birthday}>{data.birthday ?? '-'}</Text>
        </View>
        {/* 雷达图区域（带侧边文字）*/}
        <View style={styles.chartWrapper}>
          {/* 左侧"水晶"文字 */}
          <View style={styles.leftLabel}>
            {LABEL_TEXTS.RADAR_LEFT_LABEL.split('').map((char, index) => (
              <Text key={index} style={styles.sideLabelText}>
                {char}
              </Text>
            ))}
          </View>

          {/* 中间雷达图容器 */}
          <View style={styles.chartSection}>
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
              <Text style={styles.imbalanceValue}>
                {`${(data.imbalanceRate ?? 0).toFixed(1)}%`}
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

          {/* 右侧"推荐"文字 */}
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
        <View style={styles.crystalSection}>
          <Text style={styles.sectionTitle}>推荐水晶</Text>
          <View style={styles.crystalCard}>
            <Text style={styles.crystalName}>{data.singleCrystal.crystal ?? '-'}</Text>
            <Text style={styles.crystalInfo}>
              {`${data.singleCrystal.dimension ?? '-'} · ${data.singleCrystal.color ?? '-'}`}
            </Text>
          </View>
        </View>
        <View style={styles.braceletSection}>
          <Text style={styles.sectionTitle}>平衡手链配置</Text>
          {(() => {
            // 获取失衡属性列表
            const imbalancedDimensions = recommenderService.getImbalancedDimensions(data.scores);
            
            // 如果没有失衡属性，显示平衡手链定制提示
            if (imbalancedDimensions.length === 0) {
              return (
                <View style={styles.balanceGoodContainer}>
                  <Text style={styles.balanceGoodText} testID="shareable-balance-good-message">
                    {LABEL_TEXTS.BALANCE_GOOD_MESSAGE}
                  </Text>
                </View>
              );
            }
            
            // 显示平衡手链配置列表
            return (
              <View style={styles.braceletList}>
                {data.balanceBracelet.map((item, index) => (
                  <View key={index} style={styles.braceletItemContainer}>
                    <View style={styles.braceletItemInfo}>
                      <Text style={styles.braceletItemCrystal}>{item.crystal ?? '-'}</Text>
                      <Text style={styles.braceletItemDimension}>{item.dimension ?? '-'}</Text>
                    </View>
                    <Text style={styles.braceletItemCount}>{LABEL_TEXTS.CUSTOM_MADE}</Text>
                  </View>
                ))}
              </View>
            );
          })()}
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>五维能量水晶分析系统</Text>
        </View>
      </View>
    );

    return (
      <ViewShot
        ref={ref}
        options={{format: 'png', quality: 1}}
        style={styles.container}>
        {/* 如果提供了背景图，使用 ImageBackground 包裹内容 */}
        {/* 否则使用普通 View（降级方案） */}
        {backgroundImage ? (
          <ImageBackground
            source={backgroundImage}
            style={styles.backgroundImage}
            resizeMode="cover"
            testID="shareable-background-image"
            // 性能优化：使用 defaultSource 提供占位图，提升加载体验
            defaultSource={backgroundImage}>
            {content}
          </ImageBackground>
        ) : (
          content
        )}
      </ViewShot>
    );
  },
);

// 【性能优化】使用 React.memo 包裹组件，避免不必要的重渲染
// 只有当 props 变化时才重新渲染
const MemoizedShareableResultView = React.memo(ShareableResultView);

// ============================================
// 样式定义
// ============================================
const styles = StyleSheet.create({
  // 主容器（ViewShot 容器）
  container: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
  },
  // 背景图样式
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  // 内容包裹器（用于在背景图上显示内容）
  contentWrapper: {
    flex: 1,
  },
  // 醒目标语区域
  sloganSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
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
  // 头部
  header: {
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#667eea',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 12,
    borderRadius: 8,
  },
  // 主标题
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#667eea',
  },
  // 副标题（英文）
  subtitle: {
    fontSize: 12,
    color: '#999999',
    marginTop: 4,
  },
  // 信息区域
  infoSection: {
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 12,
    borderRadius: 8,
  },
  // 记录编号
  recordId: {
    fontSize: 14,
    color: '#666666',
  },
  // 生日
  birthday: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 4,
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
    marginRight: 6,
  },
  // 右侧标签
  rightLabel: {
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  // 侧边标签文字样式
  sideLabelText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginVertical: 3,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 2,
  },
  // 雷达图区域
  chartSection: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 12,
    borderRadius: 8,
  },
  // 失衡率信息（在雷达图内）
  imbalanceInChart: {
    marginTop: 12,
    alignItems: 'center',
  },
  // 失衡率标签
  imbalanceLabel: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 6,
  },
  // 失衡率数值
  imbalanceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#667eea',
    marginBottom: 4,
  },
  // 失衡率描述
  imbalanceDesc: {
    fontSize: 12,
    color: '#666666',
  },
  // 得分区域
  scoresSection: {
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 12,
    borderRadius: 8,
  },
  // 区块标题
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  // 得分网格（两列布局）
  scoresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  // 得分项
  scoreItem: {
    width: '48%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  // 维度名称
  scoreName: {
    fontSize: 14,
    color: '#666666',
  },
  // 得分数值
  scoreValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#667eea',
  },
  // 失衡率区域
  imbalanceSection: {
    alignItems: 'center',
    marginBottom: 16,
    padding: 12,
    backgroundColor: 'rgba(245, 245, 245, 0.95)',
    borderRadius: 8,
  },
  // 失衡率数值
  imbalanceRate: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#667eea',
  },
  // 水晶推荐区域
  crystalSection: {
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 12,
    borderRadius: 8,
  },
  // 水晶卡片
  crystalCard: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#667eea',
  },
  // 水晶名称
  crystalName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  // 水晶信息
  crystalInfo: {
    fontSize: 14,
    color: '#666666',
    marginTop: 4,
  },
  // 手串区域
  braceletSection: {
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 12,
    borderRadius: 8,
  },
  // 手串列表
  braceletList: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 8,
  },
  // 手串项容器
  braceletItemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 8,
  },
  // 手串项信息
  braceletItemInfo: {
    flex: 1,
  },
  // 手串项水晶名称
  braceletItemCrystal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 4,
  },
  // 手串项维度
  braceletItemDimension: {
    fontSize: 14,
    color: '#666666',
  },
  // 手串项锭制标识
  braceletItemCount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#667eea',
  },
  // 能量平衡良好容器
  balanceGoodContainer: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  // 能量平衡良好文字
  balanceGoodText: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
  // 页脚
  footer: {
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 12,
    borderRadius: 8,
  },
  // 页脚文字
  footerText: {
    fontSize: 12,
    color: '#999999',
  },
});

export default MemoizedShareableResultView;

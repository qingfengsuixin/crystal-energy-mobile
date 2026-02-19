/**
 * 分析中卡片组件
 * 
 * 【功能】
 * 显示"正在分析"的等待卡片，包含：
 * 1. 倒计时提示
 * 2. 固定的水晶图片（渐变背景代替）
 * 3. 固定的引导文案
 */

import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {CHAT_CONFIG} from '../../types/chat';

interface AnalyzingCardProps {
  countdown: number;    // 剩余秒数
}

export const AnalyzingCard: React.FC<AnalyzingCardProps> = ({countdown}) => {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* 倒计时标题 */}
        <View style={styles.header}>
          <Text style={styles.loadingIcon}>⏳</Text>
          <View style={styles.headerText}>
            <Text style={styles.title}>{CHAT_CONFIG.ANALYZING_TITLE}</Text>
            <Text style={styles.countdown}>
              {CHAT_CONFIG.ANALYZING_SUBTITLE.replace('{seconds}', countdown.toString())}
            </Text>
          </View>
        </View>

        {/* 水晶图片区域（使用渐变背景代替） */}
        <View style={styles.imageContainer}>
          <View style={styles.crystalPlaceholder}>
            <Text style={styles.crystalEmoji}>🔮</Text>
            <Text style={styles.crystalText}>水晶能量分析</Text>
          </View>
        </View>

        {/* 引导文案 */}
        <View style={styles.footer}>
          <Text style={styles.description}>
            {CHAT_CONFIG.ANALYZING_DESCRIPTION}
          </Text>
        </View>

        {/* 进度条 */}
        <View style={styles.progressContainer}>
          <View 
            style={[
              styles.progressBar, 
              {width: `${((CHAT_CONFIG.COUNTDOWN_SECONDS - countdown) / CHAT_CONFIG.COUNTDOWN_SECONDS) * 100}%`}
            ]} 
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-start',
    marginVertical: 8,
    marginHorizontal: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    width: '85%',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  loadingIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  countdown: {
    fontSize: 14,
    color: '#667eea',
    marginTop: 2,
  },
  imageContainer: {
    padding: 20,
    alignItems: 'center',
  },
  crystalPlaceholder: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    // React Native 不支持 linear-gradient，使用纯色代替
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
  },
  crystalEmoji: {
    fontSize: 48,
  },
  crystalText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 8,
  },
  footer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  description: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  progressContainer: {
    height: 4,
    backgroundColor: '#eee',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#667eea',
  },
});

export default AnalyzingCard;

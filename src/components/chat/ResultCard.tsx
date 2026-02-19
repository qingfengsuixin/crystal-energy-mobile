/**
 * 结果卡片组件
 * 
 * 【功能】
 * 分析完成后显示的可点击卡片，点击后跳转到详情页
 */

import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {AnalysisResult} from '../../types';
import {CHAT_CONFIG} from '../../types/chat';

interface ResultCardProps {
  result: AnalysisResult;           // 分析结果
  onPress: (result: AnalysisResult) => void;  // 点击回调
}

export const ResultCard: React.FC<ResultCardProps> = ({result, onPress}) => {
  // 格式化时间显示
  const formatTime = (dateStr?: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.card}
        onPress={() => onPress(result)}
        activeOpacity={0.9}>
        {/* 完成标题 */}
        <View style={styles.header}>
          <Text style={styles.completeIcon}>✅</Text>
          <View style={styles.headerText}>
            <Text style={styles.title}>{CHAT_CONFIG.COMPLETE_TITLE}</Text>
            <Text style={styles.recordId}>记录编号: #{result.id}</Text>
          </View>
        </View>

        {/* 水晶图片区域 */}
        <View style={styles.imageContainer}>
          <View style={styles.crystalPlaceholder}>
            <Text style={styles.crystalEmoji}>💎</Text>
            <Text style={styles.crystalName}>{result.singleCrystal.crystal}</Text>
            <Text style={styles.crystalDimension}>
              针对{result.singleCrystal.dimension}运势
            </Text>
          </View>
        </View>

        {/* 简要信息 */}
        <View style={styles.summary}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>生日</Text>
            <Text style={styles.summaryValue}>{result.birthday}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>失衡率</Text>
            <Text style={styles.summaryValue}>{result.imbalanceRate.toFixed(1)}%</Text>
          </View>
        </View>

        {/* 点击提示 */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>{CHAT_CONFIG.COMPLETE_SUBTITLE}</Text>
          <Text style={styles.arrow}>›</Text>
        </View>
      </TouchableOpacity>
      
      {/* 时间显示 */}
      <Text style={styles.time}>{formatTime(result.createdAt)}</Text>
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
    borderWidth: 2,
    borderColor: '#667eea',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f0f4ff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e7ff',
  },
  completeIcon: {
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
  recordId: {
    fontSize: 13,
    color: '#667eea',
    marginTop: 2,
  },
  imageContainer: {
    padding: 16,
    alignItems: 'center',
  },
  crystalPlaceholder: {
    width: '100%',
    height: 100,
    borderRadius: 12,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
  },
  crystalEmoji: {
    fontSize: 36,
  },
  crystalName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 4,
  },
  crystalDimension: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    marginTop: 2,
  },
  summary: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#999',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: '#667eea',
  },
  footerText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  arrow: {
    color: '#fff',
    fontSize: 20,
    marginLeft: 4,
  },
  time: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
});

export default ResultCard;

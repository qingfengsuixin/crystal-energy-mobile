/**
 * 聊天模式结果详情页 - ChatResultScreen
 * 
 * 【功能】
 * 包装 ResultScreen，添加返回按钮
 * 让用户查看完详情后可以返回聊天界面
 */

import React, {useState, useCallback} from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Text,
} from 'react-native';
import {AnalysisResult} from '../types';
import ResultScreen from './ResultScreen';
import {ImagePreviewModal} from '../components';
import {backgroundImage} from '../assets';

interface ChatResultScreenProps {
  data: AnalysisResult;       // 分析结果数据
  onBack: () => void;         // 返回聊天界面
}

export const ChatResultScreen: React.FC<ChatResultScreenProps> = ({
  data,
  onBack,
}) => {
  const [showImagePreview, setShowImagePreview] = useState(false);

  const handleGenerateImage = useCallback(() => {
    setShowImagePreview(true);
  }, []);

  const handleCloseImagePreview = useCallback(() => {
    setShowImagePreview(false);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      {/* 顶部返回栏 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>‹ 返回聊天</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>分析详情</Text>
        <View style={styles.placeholder} />
      </View>

      {/* 结果内容（复用 ResultScreen） */}
      <ResultScreen
        data={data}
        onNewAnalysis={onBack}  // 新建分析 = 返回聊天
        onGenerateImage={handleGenerateImage}
        backgroundImage={backgroundImage}
      />

      {/* 图片预览弹窗 */}
      <ImagePreviewModal
        visible={showImagePreview}
        data={data}
        onClose={handleCloseImagePreview}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    padding: 4,
  },
  backText: {
    fontSize: 16,
    color: '#667eea',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 80,
  },
});

export default ChatResultScreen;

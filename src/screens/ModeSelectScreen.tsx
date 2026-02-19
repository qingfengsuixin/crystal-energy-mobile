/**
 * 模式选择界面 - ModeSelectScreen
 * 
 * 【功能】
 * App启动后的首页，让用户选择使用哪种交互模式：
 * 1. 表单模式 - 传统的表单输入方式
 * 2. 聊天模式 - 对话式交互方式
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';

interface ModeSelectScreenProps {
  onSelectForm: () => void;    // 选择表单模式
  onSelectChat: () => void;    // 选择聊天模式
  onReVerify?: () => void;     // 重新验证回调
}

export const ModeSelectScreen: React.FC<ModeSelectScreenProps> = ({
  onSelectForm,
  onSelectChat,
  onReVerify,
}) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* 标题区域 */}
        <View style={styles.header}>
          <Text style={styles.title}>五维能量水晶分析</Text>
          <Text style={styles.subtitle}>选择您喜欢的交互方式</Text>
        </View>

        {/* 模式选择按钮 */}
        <View style={styles.buttonContainer}>
          {/* 表单模式 */}
          <TouchableOpacity
            style={[styles.modeButton, styles.formButton]}
            onPress={onSelectForm}
            activeOpacity={0.8}>
            <Text style={styles.modeIcon}>📝</Text>
            <Text style={styles.modeTitle}>表单输入</Text>
            <Text style={styles.modeDescription}>
              传统表单方式{'\n'}输入生日和珠子数量{'\n'}支持查询历史记录
            </Text>
          </TouchableOpacity>

          {/* 聊天模式 */}
          <TouchableOpacity
            style={[styles.modeButton, styles.chatButton]}
            onPress={onSelectChat}
            activeOpacity={0.8}>
            <Text style={styles.modeIcon}>💬</Text>
            <Text style={styles.modeTitle}>聊天对话</Text>
            <Text style={styles.modeDescription}>
              对话式交互体验{'\n'}发送生日即可分析{'\n'}展示当天分析记录
            </Text>
          </TouchableOpacity>
        </View>

        {/* 重新验证按钮 */}
        {onReVerify && (
          <View style={styles.reVerifyContainer}>
            <TouchableOpacity
              style={styles.reVerifyButton}
              onPress={onReVerify}
              activeOpacity={0.7}>
              <Text style={styles.reVerifyText}>🔒 重新验证</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  buttonContainer: {
    gap: 20,
  },
  modeButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  formButton: {
    borderWidth: 2,
    borderColor: '#667eea',
  },
  chatButton: {
    borderWidth: 2,
    borderColor: '#f093fb',
  },
  modeIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  modeTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  modeDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  reVerifyContainer: {
    marginTop: 30,
    alignItems: 'center',
  },
  reVerifyButton: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: '#ddd',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  reVerifyText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
});

export default ModeSelectScreen;

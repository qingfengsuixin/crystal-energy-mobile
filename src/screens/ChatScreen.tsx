/**
 * 聊天界面 - ChatScreen
 * 
 * 【功能】
 * 1. 显示当天的分析记录（从数据库读取）
 * 2. 用户输入生日后显示分析中卡片（5秒倒计时）
 * 3. 分析完成后显示结果卡片，点击可查看详情
 * 4. 支持返回模式选择页
 */

import React, {useState, useEffect, useRef, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {AnalysisResult} from '../types';
import {ChatMessage, AnalyzingState, CHAT_CONFIG} from '../types/chat';
import {
  UserMessageBubble,
  AnalyzingCard,
  ResultCard,
  ChatInput,
} from '../components/chat';
import {CalculatorService} from '../services/CalculatorService';
import {RecommenderService} from '../services/RecommenderService';
import {DatabaseService} from '../services/DatabaseService';
import {DEFAULT_BEAD_COUNT} from '../utils/constants';

interface ChatScreenProps {
  onBack: () => void;                              // 返回模式选择
  onViewResult: (result: AnalysisResult) => void;  // 查看结果详情
}

export const ChatScreen: React.FC<ChatScreenProps> = ({onBack, onViewResult}) => {
  // 消息列表
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  // 分析中状态
  const [analyzingState, setAnalyzingState] = useState<AnalyzingState | null>(null);
  // 加载状态
  const [isLoading, setIsLoading] = useState(true);

  // 服务实例
  const calculatorService = useRef(new CalculatorService()).current;
  const recommenderService = useRef(new RecommenderService()).current;
  const databaseService = useRef(new DatabaseService()).current;

  // FlatList 引用，用于自动滚动
  const flatListRef = useRef<FlatList>(null);

  // 倒计时定时器
  const countdownTimer = useRef<NodeJS.Timeout | null>(null);

  // ============================================
  // 初始化：加载当天的分析记录
  // ============================================
  useEffect(() => {
    const loadTodayRecords = async () => {
      try {
        await databaseService.initialize();
        const allRecords = await databaseService.getAllRecords();
        
        // 过滤当天的记录
        const today = new Date();
        const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        
        const todayRecords = allRecords.filter(record => {
          if (!record.createdAt) return false;
          return record.createdAt.startsWith(todayStr);
        });

        // 将记录转换为聊天消息
        const chatMessages: ChatMessage[] = [];
        todayRecords.reverse().forEach(record => {
          // 用户消息（从生日反推输入）
          chatMessages.push({
            id: `user_${record.id}`,
            type: 'user',
            messageType: 'text',
            content: record.birthday,
            timestamp: new Date(record.createdAt || Date.now()),
          });
          // 系统结果卡片
          chatMessages.push({
            id: `result_${record.id}`,
            type: 'system',
            messageType: 'result',
            content: '',
            analysisResult: record,
            timestamp: new Date(record.createdAt || Date.now()),
          });
        });

        setMessages(chatMessages);
        setIsLoading(false);
      } catch (error) {
        console.error('加载记录失败:', error);
        setIsLoading(false);
      }
    };

    loadTodayRecords();

    // 清理定时器
    return () => {
      if (countdownTimer.current) {
        clearInterval(countdownTimer.current);
      }
    };
  }, [databaseService]);

  // ============================================
  // 处理用户发送消息
  // ============================================
  const handleSend = useCallback(async (text: string) => {
    // 标准化生日格式（支持8位或6位）
    let birthday = text.replace(/\D/g, ''); // 移除非数字字符
    
    // 如果是8位（19860521），转换为6位（860521）
    if (birthday.length === 8) {
      birthday = birthday.substring(2);
    }

    // 验证格式
    if (!calculatorService.validateBirthday(birthday)) {
      Alert.alert('格式错误', '请输入正确的出生日期\n支持格式：19860521 或 860521');
      return;
    }

    // 添加用户消息
    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      type: 'user',
      messageType: 'text',
      content: text,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);

    // 开始分析（显示倒计时卡片）
    setAnalyzingState({
      isAnalyzing: true,
      countdown: CHAT_CONFIG.COUNTDOWN_SECONDS,
      birthday: birthday,
    });

    // 启动倒计时
    let countdown = CHAT_CONFIG.COUNTDOWN_SECONDS;
    countdownTimer.current = setInterval(() => {
      countdown -= 1;
      if (countdown <= 0) {
        // 倒计时结束，执行分析
        clearInterval(countdownTimer.current!);
        performAnalysis(birthday);
      } else {
        setAnalyzingState(prev => prev ? {...prev, countdown} : null);
      }
    }, 1000);

    // 滚动到底部
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({animated: true});
    }, 100);
  }, [calculatorService]);

  // ============================================
  // 执行分析
  // ============================================
  const performAnalysis = async (birthday: string) => {
    try {
      // 计算五维得分
      const scores = calculatorService.calculateScores(birthday);
      const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
      const singleCrystal = recommenderService.recommendSingleCrystal(scores);
      const balanceBracelet = recommenderService.recommendBalanceBracelet(
        scores,
        DEFAULT_BEAD_COUNT,
      );
      const formattedBirthday = calculatorService.formatBirthday(birthday);

      // 保存到数据库
      const result = {
        birthday: formattedBirthday,
        scores,
        imbalanceRate,
        singleCrystal,
        balanceBracelet,
      };
      const recordId = await databaseService.saveRecord(result);
      const savedResult = await databaseService.getRecordById(recordId);

      if (savedResult) {
        // 添加结果卡片消息
        const resultMessage: ChatMessage = {
          id: `result_${recordId}`,
          type: 'system',
          messageType: 'result',
          content: '',
          analysisResult: savedResult,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, resultMessage]);
      }
    } catch (error) {
      console.error('分析失败:', error);
      Alert.alert('错误', '分析失败，请重试');
    } finally {
      setAnalyzingState(null);
    }
  };

  // ============================================
  // 渲染消息项
  // ============================================
  const renderMessage = ({item}: {item: ChatMessage}) => {
    if (item.type === 'user') {
      return <UserMessageBubble content={item.content} timestamp={item.timestamp} />;
    }
    if (item.messageType === 'result' && item.analysisResult) {
      return <ResultCard result={item.analysisResult} onPress={onViewResult} />;
    }
    return null;
  };

  // ============================================
  // 渲染
  // ============================================
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>加载中...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* 顶部导航栏 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>‹ 返回</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>水晶能量分析</Text>
        <View style={styles.placeholder} />
      </View>

      {/* 消息列表 */}
      <FlatList
        ref={flatListRef}
        style={styles.messageList}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.messageListContent}
        onContentSizeChange={() => {
          flatListRef.current?.scrollToEnd({animated: true});
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>💬</Text>
            <Text style={styles.emptyText}>发送您的出生日期开始分析</Text>
            <Text style={styles.emptyHint}>支持格式：19860521 或 860521</Text>
          </View>
        }
        ListFooterComponent={
          analyzingState ? (
            <AnalyzingCard countdown={analyzingState.countdown} />
          ) : null
        }
      />

      {/* 底部输入框 */}
      <ChatInput
        onSend={handleSend}
        disabled={analyzingState?.isAnalyzing}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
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
    width: 50,
  },
  messageList: {
    flex: 1,
  },
  messageListContent: {
    paddingVertical: 16,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  emptyHint: {
    fontSize: 14,
    color: '#999',
  },
});

export default ChatScreen;

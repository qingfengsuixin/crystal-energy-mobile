/**
 * Crystal Energy Mobile App - 五维能量水晶分析应用
 * 
 * 【小白解释】
 * 这是整个App的"大门"（入口文件），所有功能都从这里开始。
 * 
 * 【主要职责】
 * 1. 管理App的状态（当前在哪个页面、分析结果是什么）
 * 2. 初始化数据库
 * 3. 协调各个服务（计算、推荐、存储）
 * 4. 处理用户操作（分析、查询、生成图片）
 * 5. 支持两种交互模式：表单模式 和 聊天模式
 */

import React, {useState, useEffect, useMemo, useCallback} from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Alert,
  View,
  Text,
} from 'react-native';
import {
  InputScreen,
  ResultScreen,
  ModeSelectScreen,
  ChatScreen,
  ChatResultScreen,
  PasswordInputScreen,
} from './src/screens';
import {ImagePreviewModal} from './src/components';
import {CalculatorService} from './src/services/CalculatorService';
import {RecommenderService} from './src/services/RecommenderService';
import {databaseService} from './src/services/DatabaseService';
import {authService} from './src/services/AuthService';
import {AnalysisResult} from './src/types';
import {backgroundImage} from './src/assets';

// 定义屏幕类型
type Screen = 
  | 'passwordInput'   // 密码输入页
  | 'modeSelect'      // 模式选择页
  | 'formInput'       // 表单输入页
  | 'formResult'      // 表单结果页
  | 'chat'            // 聊天页
  | 'chatResult';     // 聊天结果详情页

function App(): React.JSX.Element {
  // ============================================
  // 状态管理
  // ============================================
  
  // 当前显示的屏幕
  const [currentScreen, setCurrentScreen] = useState<Screen>('passwordInput');
  
  // 分析结果数据
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  
  // 是否正在加载
  const [isLoading, setIsLoading] = useState(true);
  
  // 是否显示图片预览弹窗（表单模式用）
  const [showImagePreview, setShowImagePreview] = useState(false);

  // ============================================
  // 服务实例
  // ============================================
  const calculatorService = useMemo(() => new CalculatorService(), []);
  const recommenderService = useMemo(() => new RecommenderService(), []);

  // ============================================
  // 初始化数据库和检查验证状态
  // ============================================
  useEffect(() => {
    const initDatabase = async () => {
      try {
        await databaseService.initialize();
        
        // 检查验证状态
        const isVerified = await authService.getVerificationStatus();
        
        if (isVerified) {
          // 已验证，跳转到模式选择页面
          setCurrentScreen('modeSelect');
        } else {
          // 未验证，显示密码输入页面
          setCurrentScreen('passwordInput');
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('数据库初始化失败:', error);
        Alert.alert('错误', '数据库初始化失败，请重启应用');
        setIsLoading(false);
      }
    };
    initDatabase();
  }, [databaseService]);

  // ============================================
  // 认证处理
  // ============================================
  const handleVerificationSuccess = useCallback(() => {
    setCurrentScreen('modeSelect');
  }, []);

  const handleReVerify = useCallback(async () => {
    try {
      await authService.clearVerificationStatus();
      setCurrentScreen('passwordInput');
    } catch (error) {
      console.error('清除验证状态失败:', error);
      Alert.alert('错误', '重新验证失败，请重试');
    }
  }, []);

  // ============================================
  // 模式选择处理
  // ============================================
  const handleSelectFormMode = useCallback(() => {
    setCurrentScreen('formInput');
  }, []);

  const handleSelectChatMode = useCallback(() => {
    setCurrentScreen('chat');
  }, []);

  const handleBackToModeSelect = useCallback(() => {
    setAnalysisResult(null);
    setCurrentScreen('modeSelect');
  }, []);

  // ============================================
  // 表单模式：处理分析请求
  // ============================================
  const handleAnalyze = useCallback(
    async (birthday: string, beadCount: number) => {
      try {
        if (!calculatorService.validateBirthday(birthday)) {
          Alert.alert('错误', '请输入正确的生日格式（YYMMDD），例如：951026');
          return;
        }

        const scores = calculatorService.calculateScores(birthday);
        const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
        const singleCrystal = recommenderService.recommendSingleCrystal(scores);
        const balanceBracelet = recommenderService.recommendBalanceBracelet(
          scores,
          beadCount,
        );
        const formattedBirthday = calculatorService.formatBirthday(birthday);

        const result = {
          id: 0,
          birthday: formattedBirthday,
          scores,
          imbalanceRate,
          singleCrystal,
          balanceBracelet,
        };

        const recordId = await databaseService.saveRecord(result);
        const savedResult = await databaseService.getRecordById(recordId);

        if (savedResult) {
          setAnalysisResult(savedResult);
          setCurrentScreen('formResult');
        } else {
          throw new Error('获取保存的记录失败');
        }
      } catch (error) {
        console.error('分析失败:', error);
        Alert.alert('错误', '分析失败，请重试');
      }
    },
    [calculatorService, recommenderService, databaseService],
  );

  // ============================================
  // 表单模式：处理查询请求
  // ============================================
  const handleQuery = useCallback(
    async (recordId: number) => {
      try {
        const result = await databaseService.getRecordById(recordId);
        if (result) {
          setAnalysisResult(result);
          setCurrentScreen('formResult');
        } else {
          Alert.alert('错误', '记录不存在，请检查编号是否正确');
        }
      } catch (error) {
        console.error('查询失败:', error);
        Alert.alert('错误', '查询失败，请重试');
      }
    },
    [databaseService],
  );

  // ============================================
  // 表单模式：新建分析
  // ============================================
  const handleNewAnalysis = useCallback(() => {
    setAnalysisResult(null);
    setCurrentScreen('formInput');
  }, []);

  // ============================================
  // 表单模式：生成图片
  // ============================================
  const handleGenerateImage = useCallback(() => {
    setShowImagePreview(true);
  }, []);

  const handleCloseImagePreview = useCallback(() => {
    setShowImagePreview(false);
  }, []);

  // ============================================
  // 聊天模式：查看结果详情
  // ============================================
  const handleViewChatResult = useCallback((result: AnalysisResult) => {
    setAnalysisResult(result);
    setCurrentScreen('chatResult');
  }, []);

  // ============================================
  // 聊天模式：返回聊天界面
  // ============================================
  const handleBackToChat = useCallback(() => {
    setAnalysisResult(null);
    setCurrentScreen('chat');
  }, []);

  // ============================================
  // 加载界面
  // ============================================
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>初始化中...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ============================================
  // 主界面渲染
  // ============================================
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />
      
      {/* 密码输入页 */}
      {currentScreen === 'passwordInput' && (
        <PasswordInputScreen onVerificationSuccess={handleVerificationSuccess} />
      )}

      {/* 模式选择页 */}
      {currentScreen === 'modeSelect' && (
        <ModeSelectScreen
          onSelectForm={handleSelectFormMode}
          onSelectChat={handleSelectChatMode}
          onReVerify={handleReVerify}
        />
      )}

      {/* 表单模式：输入页 */}
      {currentScreen === 'formInput' && (
        <>
          <InputScreen onAnalyze={handleAnalyze} onQuery={handleQuery} />
          {/* 添加返回按钮 */}
          <View style={styles.backButtonContainer}>
            <Text style={styles.backLink} onPress={handleBackToModeSelect}>
              ‹ 返回模式选择
            </Text>
          </View>
        </>
      )}

      {/* 表单模式：结果页 */}
      {currentScreen === 'formResult' && analysisResult && (
        <>
          <ResultScreen
            data={analysisResult}
            onNewAnalysis={handleNewAnalysis}
            onGenerateImage={handleGenerateImage}
            backgroundImage={backgroundImage}
          />
          <ImagePreviewModal
            visible={showImagePreview}
            data={analysisResult}
            onClose={handleCloseImagePreview}
          />
        </>
      )}

      {/* 聊天模式：聊天页 */}
      {currentScreen === 'chat' && (
        <ChatScreen
          onBack={handleBackToModeSelect}
          onViewResult={handleViewChatResult}
        />
      )}

      {/* 聊天模式：结果详情页 */}
      {currentScreen === 'chatResult' && analysisResult && (
        <ChatResultScreen
          data={analysisResult}
          onBack={handleBackToChat}
        />
      )}
    </SafeAreaView>
  );
}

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
    fontSize: 18,
    color: '#666666',
  },
  backButtonContainer: {
    position: 'absolute',
    top: 10,
    left: 16,
    zIndex: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 8,
    paddingHorizontal: 4,
  },
  backLink: {
    fontSize: 16,
    color: '#667eea',
    padding: 8,
    fontWeight: '600',
  },
});

export default App;

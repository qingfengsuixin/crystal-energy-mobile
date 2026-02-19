/**
 * PasswordInputScreen - 密码输入界面
 * 
 * 【功能】
 * 应用首次启动时的密码验证界面，用户需要输入正确的密码才能使用应用。
 * 
 * 【主要功能】
 * 1. 密码输入和验证
 * 2. 密码可见性切换（显示/隐藏）
 * 3. 错误提示显示
 * 4. 验证成功后触发回调
 */

import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import {authService} from '../services/AuthService';

interface PasswordInputScreenProps {
  onVerificationSuccess: () => void; // 验证成功回调
}

export const PasswordInputScreen: React.FC<PasswordInputScreenProps> = ({
  onVerificationSuccess,
}) => {
  // ============================================
  // 状态管理
  // ============================================
  const [password, setPassword] = useState(''); // 用户输入的密码
  const [showPassword, setShowPassword] = useState(false); // 是否显示密码
  const [errorMessage, setErrorMessage] = useState(''); // 错误提示信息
  const [isVerifying, setIsVerifying] = useState(false); // 是否正在验证

  // ============================================
  // 切换密码可见性
  // ============================================
  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // ============================================
  // 处理密码提交
  // ============================================
  const handleSubmit = async () => {
    // 验证密码不为空
    const trimmedPassword = password.trim();
    if (!trimmedPassword) {
      setErrorMessage('请输入密码');
      return;
    }

    // 清除之前的错误信息
    setErrorMessage('');
    setIsVerifying(true);

    try {
      // 调用 AuthService 验证密码（使用去除空格后的密码）
      const isValid = await authService.verifyPassword(trimmedPassword);

      if (isValid) {
        // 密码正确，保存验证状态
        await authService.setVerificationStatus(true);
        // 触发验证成功回调
        onVerificationSuccess();
      } else {
        // 密码错误，显示错误提示
        setErrorMessage('密码错误无法使用');
        // 清空密码输入框
        setPassword('');
      }
    } catch (error) {
      console.error('密码验证失败:', error);
      // 显示详细错误信息以便调试
      const errorMsg = error instanceof Error ? error.message : String(error);
      setErrorMessage(`密码验证失败: ${errorMsg}`);
    } finally {
      setIsVerifying(false);
    }
  };

  // ============================================
  // 渲染界面
  // ============================================
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.content}>
        {/* 标题区域 */}
        <View style={styles.header}>
          <Text style={styles.title}>请输入密码</Text>
          <Text style={styles.subtitle}>输入有效密码以使用应用</Text>
        </View>

        {/* 密码输入区域 */}
        <View style={styles.inputSection}>
          <View style={styles.inputContainer}>
            <TextInput
              style={[styles.input, errorMessage && styles.inputError]}
              value={password}
              onChangeText={text => {
                setPassword(text);
                // 清除错误信息
                if (errorMessage) {
                  setErrorMessage('');
                }
              }}
              placeholder="请输入密码"
              placeholderTextColor="#999"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isVerifying}
            />
            {/* 显示/隐藏密码按钮 */}
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={handleTogglePasswordVisibility}
              disabled={isVerifying}>
              <Text style={styles.eyeIcon}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
            </TouchableOpacity>
          </View>

          {/* 错误提示 */}
          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : null}

          {/* 提交按钮 */}
          <TouchableOpacity
            style={[styles.submitButton, isVerifying && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isVerifying}
            activeOpacity={0.8}>
            {isVerifying ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>确认</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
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
  inputSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
    marginBottom: 12,
  },
  input: {
    flex: 1,
    padding: 12,
    fontSize: 16,
    color: '#333',
    minHeight: 48,
  },
  inputError: {
    borderColor: '#f44336',
  },
  eyeButton: {
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyeIcon: {
    fontSize: 24,
  },
  errorText: {
    color: '#f44336',
    fontSize: 14,
    marginBottom: 12,
  },
  submitButton: {
    backgroundColor: '#667eea',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#aaa',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default PasswordInputScreen;

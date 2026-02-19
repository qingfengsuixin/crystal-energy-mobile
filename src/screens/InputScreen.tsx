/**
 * InputScreen - 输入界面
 * 
 * 用户输入生日和珠子数量，或查询历史记录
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
  ScrollView,
  Alert,
} from 'react-native';
import {
  DEFAULT_BEAD_COUNT,
} from '../utils/constants';

interface InputScreenProps {
  onAnalyze: (birthday: string, beadCount: number) => void;
  onQuery: (recordId: number) => void;
}

export const InputScreen: React.FC<InputScreenProps> = ({
  onAnalyze,
  onQuery,
}) => {
  const [birthday, setBirthday] = useState('');
  const [recordId, setRecordId] = useState('');
  const [errors, setErrors] = useState<{
    birthday?: string;
    recordId?: string;
  }>({});

  /**
   * 验证生日格式
   */
  const validateBirthday = (value: string): boolean => {
    if (!value) {
      setErrors(prev => ({...prev, birthday: '请输入出生日期'}));
      return false;
    }

    if (!/^\d{6}$/.test(value)) {
      setErrors(prev => ({
        ...prev,
        birthday: '请输入正确的生日格式（YYMMDD），例如：951026',
      }));
      return false;
    }

    const month = parseInt(value.substring(2, 4), 10);
    const day = parseInt(value.substring(4, 6), 10);

    if (month < 1 || month > 12) {
      setErrors(prev => ({...prev, birthday: '月份必须在 01-12 之间'}));
      return false;
    }

    if (day < 1 || day > 31) {
      setErrors(prev => ({...prev, birthday: '日期必须在 01-31 之间'}));
      return false;
    }

    setErrors(prev => ({...prev, birthday: undefined}));
    return true;
  };

  /**
   * 验证记录 ID
   */
  const validateRecordId = (value: string): boolean => {
    if (!value) {
      setErrors(prev => ({...prev, recordId: '请输入记录编号'}));
      return false;
    }

    const id = parseInt(value, 10);
    if (isNaN(id) || id < 1) {
      setErrors(prev => ({...prev, recordId: '请输入有效的记录编号'}));
      return false;
    }

    setErrors(prev => ({...prev, recordId: undefined}));
    return true;
  };

  /**
   * 处理分析按钮点击
   */
  const handleAnalyze = () => {
    const isBirthdayValid = validateBirthday(birthday);

    if (isBirthdayValid) {
      onAnalyze(birthday, DEFAULT_BEAD_COUNT);
    }
  };

  /**
   * 处理查询按钮点击
   */
  const handleQuery = () => {
    if (validateRecordId(recordId)) {
      onQuery(parseInt(recordId, 10));
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>五维能量水晶分析系统</Text>
          <Text style={styles.subtitle}>基于出生日期分析个人五维能量</Text>
        </View>

        {/* 新建分析区域 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>新建分析</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>出生日期（格式：YYMMDD）</Text>
            <TextInput
              style={[styles.input, errors.birthday && styles.inputError]}
              value={birthday}
              onChangeText={text => {
                setBirthday(text);
                if (errors.birthday) {
                  validateBirthday(text);
                }
              }}
              placeholder="例如：951026"
              keyboardType="numeric"
              maxLength={6}
              placeholderTextColor="#999"
            />
            {errors.birthday && (
              <Text style={styles.errorText}>{errors.birthday}</Text>
            )}
            <Text style={styles.hint}>
              示例：951026 表示 1995年10月26日
            </Text>
          </View>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleAnalyze}
            activeOpacity={0.8}>
            <Text style={styles.primaryButtonText}>开始分析</Text>
          </TouchableOpacity>
        </View>

        {/* 查询历史记录区域 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>查询历史记录</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>记录编号</Text>
            <TextInput
              style={[styles.input, errors.recordId && styles.inputError]}
              value={recordId}
              onChangeText={text => {
                setRecordId(text);
                if (errors.recordId) {
                  validateRecordId(text);
                }
              }}
              placeholder="输入记录编号"
              keyboardType="numeric"
              placeholderTextColor="#999"
            />
            {errors.recordId && (
              <Text style={styles.errorText}>{errors.recordId}</Text>
            )}
          </View>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleQuery}
            activeOpacity={0.8}>
            <Text style={styles.secondaryButtonText}>查询记录</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#fff',
    minHeight: 48,
  },
  inputError: {
    borderColor: '#f44336',
  },
  errorText: {
    color: '#f44336',
    fontSize: 14,
    marginTop: 4,
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  primaryButton: {
    backgroundColor: '#667eea',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#667eea',
    minHeight: 52,
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#667eea',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

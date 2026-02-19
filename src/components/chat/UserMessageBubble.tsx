/**
 * 用户消息气泡组件
 * 
 * 【功能】显示用户发送的消息（出生日期）
 */

import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

interface UserMessageBubbleProps {
  content: string;      // 消息内容
  timestamp: Date;      // 发送时间
}

export const UserMessageBubble: React.FC<UserMessageBubbleProps> = ({
  content,
  timestamp,
}) => {
  // 格式化时间显示
  const formatTime = (date: Date) => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.bubble}>
        <Text style={styles.content}>{content}</Text>
      </View>
      <Text style={styles.time}>{formatTime(timestamp)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-end',
    marginVertical: 8,
    marginHorizontal: 16,
  },
  bubble: {
    backgroundColor: '#667eea',
    borderRadius: 16,
    borderBottomRightRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxWidth: '75%',
  },
  content: {
    color: '#fff',
    fontSize: 16,
  },
  time: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
});

export default UserMessageBubble;

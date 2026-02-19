/**
 * 聊天模式类型定义
 * 
 * 【设计说明】
 * 聊天模式直接复用数据库中的 AnalysisResult 数据
 * 只展示当天生成的分析记录，不需要额外存储聊天记录
 */

import {AnalysisResult} from './index';

/**
 * 聊天消息类型
 * 用于在聊天界面中展示消息
 */
export interface ChatMessage {
  id: string;                    // 消息唯一ID
  type: 'user' | 'system';       // 发送方：用户 或 系统
  messageType: 'text' | 'analyzing' | 'result';  // 消息类型
  content: string;               // 消息内容（用户输入的生日）
  analysisResult?: AnalysisResult;  // 关联的分析结果
  timestamp: Date;               // 消息时间
}

/**
 * 分析中卡片的状态
 */
export interface AnalyzingState {
  isAnalyzing: boolean;          // 是否正在分析
  countdown: number;             // 倒计时剩余秒数
  birthday: string;              // 正在分析的生日
}

/**
 * 聊天配置常量
 */
export const CHAT_CONFIG = {
  // 倒计时时长（秒）
  COUNTDOWN_SECONDS: 5,
  
  // 分析中卡片文案
  ANALYZING_TITLE: '正在分析中...',
  ANALYZING_SUBTITLE: '剩余 {seconds} 秒',
  ANALYZING_DESCRIPTION: '根据您的出生日期，为您推荐最适合的能量水晶手串',
  
  // 分析完成卡片文案
  COMPLETE_TITLE: '分析完成',
  COMPLETE_SUBTITLE: '点击查看您的专属水晶推荐',
  
  // 输入框占位符
  INPUT_PLACEHOLDER: '请输入出生日期（如：19860521 或 860521）',
};

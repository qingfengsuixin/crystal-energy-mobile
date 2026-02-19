/**
 * 图片预览弹窗组件 - ImagePreviewModal
 * 
 * 【小白解释】
 * 这是一个全屏弹窗，用于：
 * 1. 预览即将生成的分享图片
 * 2. 提供"下载图片"按钮（保存到相册）
 * 3. 提供"分享"按钮（分享到微信等App）
 * 
 * 【工作流程】
 * 1. 弹窗打开时，自动截图生成图片
 * 2. 用户可以预览图片效果
 * 3. 点击"下载"保存到手机相册
 * 4. 点击"分享"打开系统分享菜单
 */

import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,              // 弹窗组件
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,  // 加载指示器
  Alert,
} from 'react-native';
import ViewShot from 'react-native-view-shot';
import {AnalysisResult} from '../types';
import {ImageGeneratorService} from '../services/ImageGeneratorService';
import ShareableResultView from './ShareableResultView';
import {backgroundImage} from '../assets/images';

// ============================================
// 组件属性接口
// ============================================
interface ImagePreviewModalProps {
  visible: boolean;       // 是否显示弹窗
  data: AnalysisResult;   // 分析结果数据
  onClose: () => void;    // 关闭弹窗回调
}

const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({
  visible,
  data,
  onClose,
}) => {
  // ============================================
  // 引用和状态
  // ============================================
  
  // ViewShot 组件的引用（用于截图）
  const viewShotRef = useRef<ViewShot>(null);
  
  // 是否正在生成图片
  const [isGenerating, setIsGenerating] = useState(false);
  
  // 是否正在保存图片
  const [isSaving, setIsSaving] = useState(false);
  
  // 是否正在分享图片
  const [isSharing, setIsSharing] = useState(false);
  
  // 生成的图片路径
  const [generatedImageUri, setGeneratedImageUri] = useState<string | null>(null);

  // 图片生成服务实例
  const imageService = new ImageGeneratorService();

  // ============================================
  // 弹窗打开时自动生成图片
  // ============================================
  useEffect(() => {
    if (visible) {
      // 重置状态
      setGeneratedImageUri(null);
      setIsGenerating(true);
      
      // 延迟执行截图，等待组件完全渲染
      // 这是解决闪退的关键：给 ViewShot 和 SVG 雷达图足够的渲染时间
      const timer = setTimeout(() => {
        generateImage();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [visible]);

  // ============================================
  // 生成图片
  // ============================================
  const generateImage = async () => {
    // 检查 ref 是否存在
    if (!viewShotRef.current) {
      console.warn('ViewShot ref 未准备好，稍后重试');
      setIsGenerating(false);
      return;
    }

    try {
      // 调用 ViewShot 的截图功能
      const uri = await (viewShotRef.current as any).capture({
        format: 'png',      // PNG 格式
        quality: 1,         // 最高质量
        result: 'tmpfile',  // 保存为临时文件
      });
      setGeneratedImageUri(uri);
    } catch (error) {
      console.error('图片生成失败:', error);
      // 不立即弹窗，避免影响用户体验
      // 用户点击保存或分享时会再次提示
    } finally {
      setIsGenerating(false);
    }
  };

  // ============================================
  // 保存图片到相册
  // ============================================
  const handleSave = async () => {
    // 检查图片是否已生成
    if (!generatedImageUri) {
      Alert.alert('提示', '请等待图片生成完成');
      return;
    }

    setIsSaving(true);
    try {
      // 生成文件名
      const filename = imageService.generateFilename(data);
      // 保存到相册
      const savedPath = await imageService.saveToGallery(
        generatedImageUri,
        filename,
      );
      Alert.alert('成功', `图片已保存到: ${savedPath}`);
    } catch (error: any) {
      Alert.alert('错误', error.message || '保存失败');
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // 分享图片
  // ============================================
  const handleShare = async () => {
    if (!generatedImageUri) {
      Alert.alert('提示', '请等待图片生成完成');
      return;
    }

    setIsSharing(true);
    try {
      await imageService.shareImage(generatedImageUri);
    } catch (error: any) {
      Alert.alert('错误', error.message || '分享失败');
    } finally {
      setIsSharing(false);
    }
  };

  // ============================================
  // 界面渲染
  // ============================================
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>分享图片预览</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>关闭</Text>
          </TouchableOpacity>
        </View>
        <ScrollView
          style={styles.previewContainer}
          contentContainerStyle={styles.previewContent}>
          <ShareableResultView 
            ref={viewShotRef} 
            data={data} 
            backgroundImage={backgroundImage} 
          />
        </ScrollView>
        {isGenerating && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#667eea" />
            <Text style={styles.loadingText}>正在生成图片...</Text>
          </View>
        )}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.button, styles.saveButton]}
            onPress={handleSave}
            disabled={isSaving || isGenerating}>
            {isSaving ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>下载图片</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.shareButton]}
            onPress={handleShare}
            disabled={isSharing || isGenerating}>
            {isSharing ? (
              <ActivityIndicator size="small" color="#667eea" />
            ) : (
              <Text style={styles.shareButtonText}>分享</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

// ============================================
// 样式定义
// ============================================
const styles = StyleSheet.create({
  // 主容器
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  // 头部
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  // 头部标题
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  // 关闭按钮
  closeButton: {
    padding: 8,
  },
  // 关闭按钮文字
  closeButtonText: {
    fontSize: 16,
    color: '#667eea',
  },
  // 预览容器
  previewContainer: {
    flex: 1,
  },
  // 预览内容
  previewContent: {
    padding: 16,
  },
  // 加载遮罩
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // 加载文字
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666666',
  },
  // 操作按钮区域
  actionButtons: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  // 按钮基础样式
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  // 保存按钮（紫色填充）
  saveButton: {
    backgroundColor: '#667eea',
    marginRight: 6,
  },
  // 分享按钮（白色边框）
  shareButton: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#667eea',
    marginLeft: 6,
  },
  // 按钮文字（白色）
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // 分享按钮文字（紫色）
  shareButtonText: {
    color: '#667eea',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ImagePreviewModal;

/**
 * 图片生成服务 - ImageGeneratorService
 * 
 * 【小白解释】
 * 这个文件就像一个"摄影师"，负责：
 * 1. 把分析结果页面截图成图片
 * 2. 保存图片到手机相册
 * 3. 分享图片给朋友（微信、QQ等）
 * 
 * 【技术说明】
 * - 使用 react-native-view-shot 截图
 * - 使用 react-native-fs 保存文件
 * - 使用 react-native-share 分享
 */

import {Platform, PermissionsAndroid} from 'react-native';
import ViewShot from 'react-native-view-shot';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import {AnalysisResult} from '../types';

export class ImageGeneratorService {
  // ViewShot 组件的引用（用于截图）
  private viewShotRef: ViewShot | null = null;

  // ============================================
  // 设置截图组件引用
  // ============================================
  /**
   * 设置 ViewShot 组件的引用
   * 
   * 【作用】告诉服务要截哪个界面
   * 【调用时机】组件挂载时自动调用
   */
  setViewShotRef(ref: ViewShot | null): void {
    this.viewShotRef = ref;
  }

  // ============================================
  // 生成分享图片
  // ============================================
  /**
   * 生成可分享的图片
   * 
   * 【输出】图片的临时文件路径（URI）
   * 
   * 【处理步骤】
   * 1. 调用 ViewShot 的 capture 方法截图
   * 2. 生成 PNG 格式的图片
   * 3. 返回图片的临时路径
   */
  async generateShareImage(): Promise<string> {
    // 检查是否已设置截图组件
    if (!this.viewShotRef) {
      throw new Error('截图组件引用未设置');
    }

    try {
      // 截图并保存为临时文件
      const uri = await (this.viewShotRef as any).capture({
        format: 'png',      // 图片格式
        quality: 1,         // 图片质量（1 = 最高）
        result: 'tmpfile',  // 保存为临时文件
      });

      return uri;
    } catch (error) {
      console.error('图片生成失败:', error);
      throw new Error('生成图片失败，请重试');
    }
  }

  // ============================================
  // 请求存储权限
  // ============================================
  /**
   * 请求安卓存储权限
   * 
   * 【输出】true = 有权限，false = 无权限
   * 
   * 【说明】
   * - iOS 不需要这个权限
   * - Android 13+ 也不需要（系统自动处理）
   * - Android 12 及以下需要用户授权
   */
  async requestStoragePermission(): Promise<boolean> {
    // iOS 不需要存储权限
    if (Platform.OS !== 'android') {
      return true;
    }

    try {
      // Android 13+ (API 33+) 不需要 WRITE_EXTERNAL_STORAGE 权限
      if (Platform.Version >= 33) {
        return true;
      }

      // 请求存储权限
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: '存储权限',
          message: '需要存储权限才能保存图片到相册',
          buttonNeutral: '稍后询问',
          buttonNegative: '取消',
          buttonPositive: '确定',
        },
      );

      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (error) {
      console.error('权限请求失败:', error);
      return false;
    }
  }

  // ============================================
  // 保存图片到相册
  // ============================================
  /**
   * 保存图片到手机相册
   * 
   * 【输入】
   * - imageUri: 图片的临时路径
   * - filename: 文件名（可选，不含扩展名）
   * 
   * 【输出】保存后的文件路径
   * 
   * 【处理步骤】
   * 1. 检查存储权限
   * 2. 创建保存目录（如果不存在）
   * 3. 复制图片到目标位置
   * 4. 刷新相册（让图片显示在相册中）
   */
  async saveToGallery(
    imageUri: string,
    filename?: string,
  ): Promise<string> {
    // 第一步：检查权限
    const hasPermission = await this.requestStoragePermission();
    if (!hasPermission) {
      throw new Error('需要存储权限才能保存图片');
    }

    try {
      // 第二步：生成文件名
      const timestamp = new Date().getTime();
      const finalFilename = filename || `crystal_energy_${timestamp}`;
      
      // 第三步：确定保存目录
      // Android 13+: 使用应用缓存目录，然后通过 MediaStore 保存
      // Android 12-: /storage/emulated/0/Pictures/CrystalEnergy/
      // iOS: 应用文档目录
      let picturesDir: string;
      if (Platform.OS === 'android') {
        if (Platform.Version >= 33) {
          // Android 13+ 使用缓存目录
          picturesDir = `${RNFS.CachesDirectoryPath}/CrystalEnergy`;
        } else {
          // Android 12 及以下使用外部存储
          picturesDir = `${RNFS.ExternalStorageDirectoryPath}/Pictures/CrystalEnergy`;
        }
      } else {
        picturesDir = RNFS.DocumentDirectoryPath;
      }

      // 第四步：创建目录（如果不存在）
      const dirExists = await RNFS.exists(picturesDir);
      if (!dirExists) {
        await RNFS.mkdir(picturesDir);
      }

      // 第五步：复制图片到目标位置
      const destPath = `${picturesDir}/${finalFilename}.png`;
      await RNFS.copyFile(imageUri, destPath);

      // 第六步：刷新相册（仅Android需要）
      // 这样图片才会显示在系统相册中
      if (Platform.OS === 'android') {
        await RNFS.scanFile(destPath);
      }

      return destPath;
    } catch (error) {
      console.error('保存图片失败:', error);
      throw new Error('保存图片失败，请检查存储空间');
    }
  }

  // ============================================
  // 分享图片
  // ============================================
  /**
   * 通过系统分享对话框分享图片
   * 
   * 【输入】
   * - imageUri: 图片路径
   * - title: 分享标题（可选）
   * 
   * 【效果】弹出系统分享菜单，用户可选择微信、QQ等App
   */
  async shareImage(imageUri: string, title?: string): Promise<void> {
    try {
      // 配置分享选项
      const shareOptions = {
        title: title || '五维能量分析结果',
        // Android 需要 file:// 前缀
        url: Platform.OS === 'android' ? `file://${imageUri}` : imageUri,
        type: 'image/png',
        failOnCancel: false, // 用户取消不算失败
      };

      // 打开系统分享对话框
      await Share.open(shareOptions);
    } catch (error: any) {
      // 用户取消分享不算错误
      if (error?.message?.includes('User did not share')) {
        return;
      }
      console.error('分享失败:', error);
      throw new Error('分享失败，请重试');
    }
  }

  // ============================================
  // 生成文件名
  // ============================================
  /**
   * 根据分析结果生成文件名
   * 
   * 【输入】data - 分析结果对象
   * 【输出】文件名（不含扩展名）
   * 
   * 【格式】crystal_energy_记录ID_日期
   * 【示例】crystal_energy_1_20260116
   */
  generateFilename(data: AnalysisResult): string {
    const date = new Date();
    // 格式化日期为 YYYYMMDD
    const dateStr = `${date.getFullYear()}${(date.getMonth() + 1)
      .toString()
      .padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}`;
    return `crystal_energy_${data.id}_${dateStr}`;
  }

  // ============================================
  // 验证图片内容（测试用）
  // ============================================
  /**
   * 检查分析结果数据是否完整
   * 
   * 【作用】确保生成图片前数据是完整的
   * 【输出】true = 数据完整，false = 数据缺失
   */
  validateImageContent(data: AnalysisResult): boolean {
    // 检查所有必需字段是否存在
    const hasId = data.id !== undefined && data.id !== null;
    const hasBirthday = data.birthday !== undefined && data.birthday !== '';
    const hasScores =
      data.scores !== undefined &&
      data.scores.career !== undefined &&
      data.scores.family !== undefined &&
      data.scores.emotion !== undefined &&
      data.scores.inspiration !== undefined &&
      data.scores.health !== undefined;
    const hasImbalanceRate =
      data.imbalanceRate !== undefined && !isNaN(data.imbalanceRate);
    const hasSingleCrystal =
      data.singleCrystal !== undefined &&
      data.singleCrystal.crystal !== undefined;
    const hasBalanceBracelet =
      data.balanceBracelet !== undefined && data.balanceBracelet.length > 0;

    // 所有字段都存在才返回 true
    return (
      hasId &&
      hasBirthday &&
      hasScores &&
      hasImbalanceRate &&
      hasSingleCrystal &&
      hasBalanceBracelet
    );
  }
}

// 导出默认类
export default ImageGeneratorService;

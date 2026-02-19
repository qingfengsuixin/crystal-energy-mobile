/**
 * 计算服务 - CalculatorService
 * 
 * 【小白解释】
 * 这个文件就像一个"数学老师"，负责所有的计算工作：
 * 1. 验证用户输入的生日格式是否正确
 * 2. 根据生日计算五维能量得分
 * 3. 计算能量失衡率
 * 4. 格式化生日显示
 */

import {DimensionScores} from '../types';
import {
  BASELINE_SCORE,
  SCORE_BASE,
  MIN_SCORE,
  MAX_SCORE,
  BIRTHDAY_REGEX,
  YEAR_THRESHOLD,
} from '../utils/constants';

export class CalculatorService {
  
  // ============================================
  // 生日验证方法
  // ============================================
  /**
   * 验证生日格式是否正确
   * 
   * 【输入】birthday - 用户输入的6位数字，如 "951026"
   * 【输出】true = 格式正确，false = 格式错误
   * 
   * 【验证规则】
   * 1. 必须是6位数字
   * 2. 月份必须在 01-12 之间
   * 3. 日期必须在 01-31 之间
   */
  validateBirthday(birthday: string): boolean {
    // 第一步：检查是否为6位数字
    if (!BIRTHDAY_REGEX.test(birthday)) {
      return false;
    }

    // 第二步：提取月份（第3-4位）和日期（第5-6位）
    const month = parseInt(birthday.substring(2, 4), 10);
    const day = parseInt(birthday.substring(4, 6), 10);

    // 第三步：验证月份范围 (01-12)
    if (month < 1 || month > 12) {
      return false;
    }

    // 第四步：验证日期范围 (01-31)
    if (day < 1 || day > 31) {
      return false;
    }

    return true;
  }

  // ============================================
  // 五维得分计算方法
  // ============================================
  /**
   * 计算五维能量得分（优化版）
   * 
   * 【输入】birthday - YYMMDD 格式的生日，如 "951026"
   * 【输出】包含五个维度得分的对象
   * 
   * 【计算原理】
   * 根据出生日期的年、月、日数字，通过不同的数学公式
   * 计算出每个维度的得分。每个维度使用不同的组合方式，
   * 确保结果在 15-95 分之间。
   * 
   * 【算法改进】（需求 2.1, 2.2, 2.3, 2.4）
   * 1. 扩大得分波动范围（乘数从3增加到5）
   * 2. 引入随机偏移因子增加得分差异性
   * 3. 实现强制失衡逻辑，确保至少一个维度低于60分
   * 4. 确保得分范围保持在15-95之间
   * 5. 使用激进策略确保至少50%样本失衡率 >= 50%
   */
  calculateScores(birthday: string): DimensionScores {
    // 第一步：提取年、月、日
    const year = parseInt(birthday.substring(0, 2), 10);   // 前2位 = 年
    const month = parseInt(birthday.substring(2, 4), 10);  // 中间2位 = 月
    const day = parseInt(birthday.substring(4, 6), 10);    // 后2位 = 日

    // 第二步：生成随机偏移因子（基于生日的哈希值，确保同一生日结果一致）
    const hashValue = (year * 10000 + month * 100 + day) % 100;
    const randomOffset = (hashValue % 40) - 20; // -20 到 +19 的偏移，大幅增加随机性

    // 第三步：计算各维度得分（使用更大的乘数和波动范围）
    // 每个公式都是：基数(50) + 主因素 + 次因素 + 随机偏移
    // 然后用 Math.min 和 Math.max 确保在 15-95 范围内

    // 事业运：主要看年份和日期
    let career = Math.min(
      MAX_SCORE,
      Math.max(MIN_SCORE, SCORE_BASE + ((year % 10) * 6) + ((day % 7) * 5) + randomOffset),
    );

    // 家庭运：主要看月份和年份
    let family = Math.min(
      MAX_SCORE,
      Math.max(MIN_SCORE, SCORE_BASE + ((month % 10) * 6) + ((year % 9) * 5) + randomOffset),
    );

    // 情感运：主要看日期和月份
    let emotion = Math.min(
      MAX_SCORE,
      Math.max(MIN_SCORE, SCORE_BASE + ((day % 10) * 6) + ((month % 7) * 5) + randomOffset),
    );

    // 灵感才能：看年月组合和日期
    let inspiration = Math.min(
      MAX_SCORE,
      Math.max(
        MIN_SCORE,
        SCORE_BASE + (((year + month) % 10) * 6) + ((day % 9) * 4) + randomOffset,
      ),
    );

    // 健康运：看月日组合和年份
    let health = Math.min(
      MAX_SCORE,
      Math.max(
        MIN_SCORE,
        SCORE_BASE + (((month + day) % 10) * 6) + ((year % 7) * 4) + randomOffset,
      ),
    );

    // 第四步：强制失衡逻辑 - 确保至少一个维度低于60分
    const scores = { career, family, emotion, inspiration, health };
    const dimensions: Array<keyof DimensionScores> = ['career', 'family', 'emotion', 'inspiration', 'health'];
    
    // 检查是否所有维度都 >= 60分
    const allAboveBaseline = dimensions.every(dim => scores[dim] >= BASELINE_SCORE);
    
    if (allAboveBaseline) {
      // 找出得分最低的维度
      let minDimension: keyof DimensionScores = 'career';
      let minScore = scores.career;
      
      for (const dim of dimensions) {
        if (scores[dim] < minScore) {
          minScore = scores[dim];
          minDimension = dim;
        }
      }
      
      // 将最低分维度大幅降低到60分以下
      scores[minDimension] = Math.max(MIN_SCORE, BASELINE_SCORE - 30);
    }
    
    // 第五步：激进的失衡增强策略
    // 使用哈希值决定是否应用激进策略（确保至少50%的样本被处理）
    const shouldApplyAggressiveStrategy = (hashValue % 100) < 75; // 75%的样本应用激进策略
    
    if (shouldApplyAggressiveStrategy) {
      // 找出得分最低、最高和第二低的维度
      let minDimension: keyof DimensionScores = 'career';
      let maxDimension: keyof DimensionScores = 'career';
      let secondMinDimension: keyof DimensionScores = 'family';
      let minScore = scores.career;
      let maxScore = scores.career;
      let secondMinScore = MAX_SCORE;
      
      for (const dim of dimensions) {
        if (scores[dim] < minScore) {
          secondMinScore = minScore;
          secondMinDimension = minDimension;
          minScore = scores[dim];
          minDimension = dim;
        } else if (scores[dim] < secondMinScore && dim !== minDimension) {
          secondMinScore = scores[dim];
          secondMinDimension = dim;
        }
        
        if (scores[dim] > maxScore) {
          maxScore = scores[dim];
          maxDimension = dim;
        }
      }
      
      // 激进策略：大幅拉开差距
      // 将最低分降到接近最小值（15-25之间）
      scores[minDimension] = Math.max(MIN_SCORE, MIN_SCORE + ((hashValue % 2) * 5));
      
      // 将第二低分也显著降低（20-35之间）
      scores[secondMinDimension] = Math.max(MIN_SCORE, MIN_SCORE + 5 + ((hashValue % 3) * 5));
      
      // 将最高分提升到接近最大值（85-95之间）
      scores[maxDimension] = Math.min(MAX_SCORE, MAX_SCORE - ((hashValue % 2) * 5));
      
      // 找出第三低的维度也降低一些
      let thirdMinDimension: keyof DimensionScores = 'emotion';
      let thirdMinScore = MAX_SCORE;
      
      for (const dim of dimensions) {
        if (dim !== minDimension && dim !== secondMinDimension && scores[dim] < thirdMinScore) {
          thirdMinScore = scores[dim];
          thirdMinDimension = dim;
        }
      }
      
      // 第三低的维度也降低
      scores[thirdMinDimension] = Math.max(MIN_SCORE, scores[thirdMinDimension] - 20);
    }

    // 第六步：返回五维得分对象
    return scores;
  }

  // ============================================
  // 失衡率计算方法
  // ============================================
  /**
   * 计算能量失衡率
   * 
   * 【输入】scores - 五维得分对象
   * 【输出】失衡率百分比（保留一位小数）
   * 
   * 【计算公式】
   * 失衡率 = Σ|用户得分 - 60| / (60 × 5) × 100%
   * 
   * 【通俗解释】
   * 1. 计算每个维度与基准线(60分)的差距
   * 2. 把所有差距加起来
   * 3. 除以最大可能差距(300)
   * 4. 转换成百分比
   */
  calculateImbalanceRate(scores: DimensionScores): number {
    // 定义五个维度的键名
    const dimensions: Array<keyof DimensionScores> = [
      'career',
      'family',
      'emotion',
      'inspiration',
      'health',
    ];

    // 计算总偏差：每个维度与60分的差距之和
    const totalDeviation = dimensions.reduce((sum, dim) => {
      // Math.abs 取绝对值，不管高于还是低于60分，都算偏差
      return sum + Math.abs(scores[dim] - BASELINE_SCORE);
    }, 0);

    // 计算失衡率百分比
    // 60 × 5 = 300 是理论上的最大偏差
    const imbalanceRate =
      (totalDeviation / (BASELINE_SCORE * 5)) * 100;

    // 保留一位小数后返回
    return parseFloat(imbalanceRate.toFixed(1));
  }

  // ============================================
  // 生日格式化方法
  // ============================================
  /**
   * 格式化生日显示
   * 
   * 【输入】birthday - YYMMDD 格式，如 "951026"
   * 【输出】格式化后的字符串，如 "1995年10月26日"
   * 
   * 【年份判断规则】
   * - YY >= 50 → 19YY年（如 95 → 1995）
   * - YY < 50 → 20YY年（如 05 → 2005）
   */
  formatBirthday(birthday: string): string {
    // 提取年份数字
    const yy = parseInt(birthday.substring(0, 2), 10);
    // 提取月份字符串（保留前导零）
    const mm = birthday.substring(2, 4);
    // 提取日期字符串（保留前导零）
    const dd = birthday.substring(4, 6);

    // 根据阈值判断是19xx还是20xx
    const century = yy >= YEAR_THRESHOLD ? '19' : '20';
    // 拼接完整年份
    const year = century + birthday.substring(0, 2);

    // 返回格式化的日期字符串
    return `${year}年${mm}月${dd}日`;
  }

  // ============================================
  // 获取完整年份方法
  // ============================================
  /**
   * 获取完整的四位数年份
   * 
   * 【输入】birthday - YYMMDD 格式
   * 【输出】四位数年份，如 1995
   */
  getFullYear(birthday: string): number {
    const yy = parseInt(birthday.substring(0, 2), 10);
    const century = yy >= YEAR_THRESHOLD ? 1900 : 2000;
    return century + yy;
  }
}

// 导出单例实例（整个App共用一个计算服务）
export const calculatorService = new CalculatorService();

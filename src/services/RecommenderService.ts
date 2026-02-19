/**
 * 推荐服务 - RecommenderService
 * 
 * 【小白解释】
 * 这个文件就像一个"水晶顾问"，负责根据你的五维得分推荐水晶：
 * 1. 推荐单一水晶：找出你最弱的维度，推荐针对性的水晶
 * 2. 推荐平衡手串：根据各维度的缺失程度，分配不同数量的珠子
 */

import {
  DimensionScores,
  SingleCrystalRecommendation,
  BalanceBraceletRecommendation,
  CrystalMapping,
  DimensionType,
  ImbalancedDimension,
} from '../types';
import {
  CRYSTAL_MAP,
  DIMENSION_NAMES,
  BASELINE_SCORE,
  DEFAULT_BEAD_COUNT,
} from '../utils/constants';

export class RecommenderService {
  
  // ============================================
  // 获取水晶映射
  // ============================================
  /**
   * 获取指定维度的水晶映射信息
   * 
   * 【输入】dimension - 维度类型（如 'career'）
   * 【输出】该维度对应的颜色和水晶列表
   * 
   * 【示例】
   * getCrystalMapping('career') 
   * → { color: '黄色', crystals: ['黄水晶', '虎眼石'] }
   */
  getCrystalMapping(dimension: DimensionType): CrystalMapping {
    return CRYSTAL_MAP[dimension];
  }

  // ============================================
  // 单一水晶推荐
  // ============================================
  /**
   * 推荐单一水晶（针对最薄弱的维度）
   * 
   * 【输入】scores - 五维得分对象
   * 【输出】单一水晶推荐信息
   * 
   * 【推荐逻辑】
   * 1. 找出得分最低的维度
   * 2. 返回该维度对应的水晶
   * 
   * 【示例】
   * 如果事业得分最低(45分)，则推荐黄水晶
   */
  recommendSingleCrystal(
    scores: DimensionScores,
  ): SingleCrystalRecommendation {
    // 定义五个维度
    const dimensions: DimensionType[] = [
      'career',
      'family',
      'emotion',
      'inspiration',
      'health',
    ];

    // 找到得分最低的维度
    let weakest: DimensionType = dimensions[0]; // 先假设第一个最弱
    dimensions.forEach(dim => {
      // 如果当前维度得分更低，就更新最弱维度
      if (scores[dim] < scores[weakest]) {
        weakest = dim;
      }
    });

    // 获取最弱维度对应的水晶信息
    const mapping = this.getCrystalMapping(weakest);

    // 返回推荐结果
    return {
      dimension: DIMENSION_NAMES[weakest],  // 维度中文名
      color: mapping.color,                  // 代表颜色
      crystal: mapping.crystals[0],          // 推荐第一个水晶
    };
  }

  // ============================================
  // 获取失衡属性列表
  // ============================================
  /**
   * 获取失衡属性列表（按失衡程度排序）
   * 
   * 【输入】scores - 五维得分对象
   * 【输出】失衡属性数组，按失衡程度从高到低排序
   * 
   * 【识别逻辑】
   * 1. 识别所有得分低于60分的维度
   * 2. 计算每个失衡维度的失衡量（60 - 实际得分）
   * 3. 按失衡量从高到低排序
   * 
   * 【返回格式】
   * [
   *   { dimension: 'career', dimensionName: '事业', deficit: 25 },
   *   { dimension: 'health', dimensionName: '健康', deficit: 18 },
   *   ...
   * ]
   * 
   * 【示例】
   * 如果事业35分、健康42分、其他维度都>=60分
   * 则返回：[
   *   { dimension: 'career', dimensionName: '事业', deficit: 25 },
   *   { dimension: 'health', dimensionName: '健康', deficit: 18 }
   * ]
   */
  getImbalancedDimensions(scores: DimensionScores): ImbalancedDimension[] {
    // 定义五个维度
    const dimensions: DimensionType[] = [
      'career',
      'family',
      'emotion',
      'inspiration',
      'health',
    ];

    // ========== 第一步：识别失衡维度 ==========
    const imbalanced: ImbalancedDimension[] = [];

    dimensions.forEach(dim => {
      // 如果得分低于基准值60分，则认为失衡
      if (scores[dim] < BASELINE_SCORE) {
        const deficit = BASELINE_SCORE - scores[dim];
        imbalanced.push({
          dimension: dim,
          dimensionName: DIMENSION_NAMES[dim],
          deficit: deficit,
        });
      }
    });

    // ========== 第二步：按失衡量从高到低排序 ==========
    imbalanced.sort((a, b) => b.deficit - a.deficit);

    return imbalanced;
  }

  // ============================================
  // 平衡手串推荐
  // ============================================
  /**
   * 推荐平衡手串配置
   * 
   * 【输入】
   * - scores: 五维得分对象
   * - totalBeads: 手串总珠子数（默认14颗）
   * 
   * 【输出】平衡手串推荐数组，每项包含维度、水晶名、珠子数
   * 
   * 【推荐逻辑】
   * 1. 计算每个维度低于60分的"缺失量"
   * 2. 按缺失比例分配珠子数量
   * 3. 缺得越多，分配的珠子越多
   * 
   * 【特殊情况】
   * 如果所有维度都达标(>=60分)，则平均分配珠子
   */
  recommendBalanceBracelet(
    scores: DimensionScores,
    totalBeads: number = DEFAULT_BEAD_COUNT,
  ): BalanceBraceletRecommendation[] {
    // 定义五个维度
    const dimensions: DimensionType[] = [
      'career',
      'family',
      'emotion',
      'inspiration',
      'health',
    ];

    // ========== 第一步：计算各维度的缺失量 ==========
    // 缺失量 = 60分 - 实际得分（只计算低于60分的）
    const deficits: Record<DimensionType, number> = {
      career: 0,
      family: 0,
      emotion: 0,
      inspiration: 0,
      health: 0,
    };

    let totalDeficit = 0; // 总缺失量

    dimensions.forEach(dim => {
      // Math.max(0, ...) 确保只计算负数差距
      // 如果得分 >= 60，缺失量为0
      const deficit = Math.max(0, BASELINE_SCORE - scores[dim]);
      deficits[dim] = deficit;
      totalDeficit += deficit;
    });

    // ========== 第二步：分配珠子 ==========
    const bracelet: BalanceBraceletRecommendation[] = [];

    if (totalDeficit === 0) {
      // 【特殊情况】全部达标，平均分配
      const beadsPerDimension = Math.floor(totalBeads / 5);
      dimensions.forEach(dim => {
        const mapping = this.getCrystalMapping(dim);
        bracelet.push({
          dimension: DIMENSION_NAMES[dim],
          crystal: mapping.crystals[0],
          count: beadsPerDimension,
        });
      });
    } else {
      // 【正常情况】按缺失比例分配
      dimensions.forEach(dim => {
        if (deficits[dim] > 0) {
          // 计算该维度应分配的珠子数
          // 公式：(该维度缺失量 / 总缺失量) × 总珠子数
          const count = Math.round((deficits[dim] / totalDeficit) * totalBeads);
          if (count > 0) {
            const mapping = this.getCrystalMapping(dim);
            bracelet.push({
              dimension: DIMENSION_NAMES[dim],
              crystal: mapping.crystals[0],
              count,
            });
          }
        }
      });
    }

    // ========== 第三步：调整总数确保等于 totalBeads ==========
    // 由于四舍五入，可能导致总数不准确，需要微调

    let currentTotal = bracelet.reduce((sum, b) => sum + b.count, 0);

    // 如果总数不足，增加第一个项目的珠子数
    while (currentTotal < totalBeads && bracelet.length > 0) {
      bracelet[0].count++;
      currentTotal++;
    }

    // 如果总数超出，减少有多个珠子的项目
    while (currentTotal > totalBeads && bracelet.length > 0) {
      // 找到珠子数大于1的项目
      const idx = bracelet.findIndex(b => b.count > 1);
      if (idx >= 0) {
        bracelet[idx].count--;
        currentTotal--;
      } else {
        break; // 没有可减少的了
      }
    }

    // ========== 第四步：过滤并返回 ==========
    // 移除珠子数为0的项目
    return bracelet.filter(b => b.count > 0);
  }
}

// 导出单例实例（整个App共用一个推荐服务）
export const recommenderService = new RecommenderService();

/**
 * 类型定义文件 - Crystal Energy Mobile App
 * 
 * 【小白解释】
 * 这个文件定义了整个App中使用的"数据模板"。
 * 就像填表格之前，先要设计好表格有哪些列一样。
 * TypeScript 通过这些定义来确保数据格式正确。
 */

// ============================================
// 五维能量得分接口
// ============================================
/**
 * 【作用】定义五个维度的得分结构
 * 【包含】事业、家庭、情感、灵感才能、健康 五个维度的分数
 * 【分数范围】每个维度 25-95 分
 */
export interface DimensionScores {
  career: number;       // 事业运得分
  family: number;       // 家庭运得分
  emotion: number;      // 情感运得分
  inspiration: number;  // 灵感才能得分
  health: number;       // 健康运得分
}

// ============================================
// 单一水晶推荐接口
// ============================================
/**
 * 【作用】定义单一水晶推荐的数据结构
 * 【使用场景】当用户某个维度特别弱时，推荐一种针对性的水晶
 */
export interface SingleCrystalRecommendation {
  dimension: string;  // 针对的维度名称（如"事业"）
  color: string;      // 代表颜色（如"黄色"）
  crystal: string;    // 推荐的水晶名称（如"黄水晶"）
}

// ============================================
// 平衡手串推荐项接口
// ============================================
/**
 * 【作用】定义平衡手串中每种水晶的配置
 * 【使用场景】根据各维度缺失程度，分配不同数量的珠子
 */
export interface BalanceBraceletRecommendation {
  dimension: string;  // 对应的维度名称
  crystal: string;    // 水晶名称
  count: number;      // 珠子数量
}

// ============================================
// 完整分析结果接口
// ============================================
/**
 * 【作用】定义一次完整分析的所有结果数据
 * 【包含】用户信息、得分、失衡率、水晶推荐等全部信息
 * 【使用场景】保存到数据库、显示在结果页面、生成分享图片
 */
export interface AnalysisResult {
  id: number;                                    // 记录编号（数据库自动生成）
  birthday: string;                              // 格式化后的生日（如"1995年10月26日"）
  scores: DimensionScores;                       // 五维能量得分
  imbalanceRate: number;                         // 失衡率（百分比）
  singleCrystal: SingleCrystalRecommendation;   // 单一水晶推荐
  balanceBracelet: BalanceBraceletRecommendation[]; // 平衡手串推荐（数组）
  createdAt?: string;                            // 创建时间（可选）
}

// ============================================
// 分析请求接口
// ============================================
/**
 * 【作用】定义用户发起分析时需要提供的数据
 */
export interface AnalysisRequest {
  birthday: string;    // 生日（YYMMDD格式，如"951026"）
  totalBeads: number;  // 手串总珠子数
}

// ============================================
// 数据库记录接口
// ============================================
/**
 * 【作用】定义数据库中存储的记录格式
 * 【说明】数据库字段名使用下划线命名（如 imbalance_rate）
 *        而代码中使用驼峰命名（如 imbalanceRate）
 */
export interface DatabaseRecord {
  id: number;              // 记录ID
  birthday: string;        // 生日
  career: number;          // 事业得分
  family: number;          // 家庭得分
  emotion: number;         // 情感得分
  inspiration: number;     // 灵感才能得分
  health: number;          // 健康得分
  imbalance_rate: number;  // 失衡率
  single_crystal: string;  // 单一水晶推荐（JSON字符串）
  balance_bracelet: string; // 平衡手串推荐（JSON字符串）
  created_at: string;      // 创建时间
}

// ============================================
// 水晶映射接口
// ============================================
/**
 * 【作用】定义每个维度对应的颜色和水晶列表
 */
export interface CrystalMapping {
  color: string;      // 代表颜色
  crystals: string[]; // 可选的水晶列表（数组）
}

// ============================================
// 维度类型
// ============================================
/**
 * 【作用】限定维度只能是这五个值之一
 * 【好处】防止拼写错误,编辑器会自动提示
 */
export type DimensionType = 'career' | 'family' | 'emotion' | 'inspiration' | 'health';

// ============================================
// 失衡维度信息接口
// ============================================
/**
 * 【作用】定义失衡维度的详细信息
 * 【使用场景】在平衡手链推荐中显示失衡的五行属性
 */
export interface ImbalancedDimension {
  dimension: DimensionType;  // 维度类型（英文）
  dimensionName: string;     // 维度中文名称
  deficit: number;           // 失衡量（60 - 实际得分）
}

// ============================================
// 认证相关类型
// ============================================
/**
 * 【作用】定义认证状态的数据结构
 * 【使用场景】在应用中管理用户的密码验证状态
 */
export interface AuthStatus {
  verified: boolean;    // 是否已通过验证
  updatedAt?: string;   // 更新时间（可选）
}

/**
 * 【作用】定义数据库中存储的认证状态记录格式
 * 【说明】数据库字段名使用下划线命名
 */
export interface AuthStatusRecord {
  id: number;                // 记录ID（固定为1，只允许一条记录）
  encrypted_status: string;  // 加密的验证状态
  updated_at: string;        // 更新时间
}

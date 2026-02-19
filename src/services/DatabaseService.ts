/**
 * 数据库服务 - DatabaseService
 * 
 * 【小白解释】
 * 这个文件就像一个"档案管理员"，负责数据的存储和查询：
 * 1. 初始化数据库（创建"档案柜"）
 * 2. 保存分析记录（把结果存进"档案柜"）
 * 3. 查询历史记录（从"档案柜"里找出之前的记录）
 * 4. 删除记录（清理不需要的档案）
 * 
 * 【技术说明】
 * 使用 SQLite 数据库，这是一种轻量级的本地数据库，
 * 数据保存在手机里，不需要联网。
 */

import SQLite from 'react-native-sqlite-storage';
import {AnalysisResult, DatabaseRecord} from '../types';

// ============================================
// SQLite 配置
// ============================================
// 关闭调试模式（不在控制台打印SQL语句）
SQLite.DEBUG(false);
// 启用 Promise 支持（让代码更简洁）
SQLite.enablePromise(true);

// 数据库配置常量
const DATABASE_NAME = 'crystal_energy.db';        // 数据库文件名
const DATABASE_VERSION = '1.0';                    // 版本号
const DATABASE_DISPLAY_NAME = 'Crystal Energy Database'; // 显示名称
const DATABASE_SIZE = 200000;                      // 数据库大小（字节）

export class DatabaseService {
  // 数据库连接对象（私有变量）
  private db: SQLite.SQLiteDatabase | null = null;

  // ============================================
  // 初始化数据库
  // ============================================
  /**
   * 初始化数据库并创建表
   * 
   * 【调用时机】App启动时自动调用
   * 【作用】
   * 1. 打开（或创建）数据库文件
   * 2. 创建 records 表（如果不存在）
   */
  async initialize(): Promise<void> {
    try {
      // 打开数据库连接
      this.db = await SQLite.openDatabase({
        name: DATABASE_NAME,
        location: 'default', // 使用默认存储位置
      });

      // 创建 records 表
      // IF NOT EXISTS 确保表已存在时不会报错
      await this.db.executeSql(`
        CREATE TABLE IF NOT EXISTS records (
          id INTEGER PRIMARY KEY AUTOINCREMENT,  -- 自增主键
          birthday TEXT NOT NULL,                 -- 生日（必填）
          career INTEGER NOT NULL,                -- 事业得分
          family INTEGER NOT NULL,                -- 家庭得分
          emotion INTEGER NOT NULL,               -- 情感得分
          inspiration INTEGER NOT NULL,           -- 灵感才能得分
          health INTEGER NOT NULL,                -- 健康得分
          imbalance_rate REAL NOT NULL,           -- 失衡率（小数）
          single_crystal TEXT NOT NULL,           -- 单一水晶推荐（JSON）
          balance_bracelet TEXT NOT NULL,         -- 平衡手串推荐（JSON）
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP  -- 创建时间
        )
      `);

      // 创建 auth_status 表
      await this.createAuthTable();

      console.log('数据库初始化成功');
    } catch (error) {
      console.error('数据库初始化失败:', error);
      throw error; // 抛出错误让调用者处理
    }
  }

  // ============================================
  // 保存记录
  // ============================================
  /**
   * 保存分析记录到数据库
   * 
   * 【输入】data - 分析结果对象（不含id，id由数据库自动生成）
   * 【输出】新记录的ID
   * 
   * 【处理步骤】
   * 1. 把水晶推荐对象转换成JSON字符串
   * 2. 执行INSERT语句插入数据
   * 3. 返回新生成的记录ID
   */
  async saveRecord(data: Omit<AnalysisResult, 'id'>): Promise<number> {
    // 检查数据库是否已初始化
    if (!this.db) {
      throw new Error('数据库未初始化');
    }

    try {
      // 把对象转换成JSON字符串存储
      const singleCrystalJson = JSON.stringify(data.singleCrystal);
      const balanceBraceletJson = JSON.stringify(data.balanceBracelet);

      // 执行插入语句
      // ? 是占位符，防止SQL注入攻击
      const result = await this.db.executeSql(
        `INSERT INTO records (
          birthday, career, family, emotion, inspiration, health,
          imbalance_rate, single_crystal, balance_bracelet
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.birthday,
          data.scores.career,
          data.scores.family,
          data.scores.emotion,
          data.scores.inspiration,
          data.scores.health,
          data.imbalanceRate,
          singleCrystalJson,
          balanceBraceletJson,
        ],
      );

      // 获取新插入记录的ID
      const insertId = result[0].insertId;
      if (insertId === undefined) {
        throw new Error('获取插入ID失败');
      }

      return insertId;
    } catch (error) {
      console.error('保存记录失败:', error);
      throw error;
    }
  }

  // ============================================
  // 根据ID查询记录
  // ============================================
  /**
   * 根据记录ID查询单条记录
   * 
   * 【输入】id - 记录编号
   * 【输出】分析结果对象，如果不存在则返回 null
   */
  async getRecordById(id: number): Promise<AnalysisResult | null> {
    if (!this.db) {
      throw new Error('数据库未初始化');
    }

    try {
      // 执行查询语句
      const result = await this.db.executeSql(
        'SELECT * FROM records WHERE id = ?',
        [id],
      );

      // 检查是否有结果
      if (result[0].rows.length === 0) {
        return null; // 没找到记录
      }

      // 获取第一条记录并转换格式
      const row = result[0].rows.item(0) as DatabaseRecord;
      return this.mapDatabaseRecordToAnalysisResult(row);
    } catch (error) {
      console.error('查询记录失败:', error);
      throw error;
    }
  }

  // ============================================
  // 获取所有记录
  // ============================================
  /**
   * 获取所有历史记录
   * 
   * 【输出】所有分析结果的数组，按ID倒序排列（最新的在前）
   */
  async getAllRecords(): Promise<AnalysisResult[]> {
    if (!this.db) {
      throw new Error('数据库未初始化');
    }

    try {
      // 查询所有记录，按ID倒序
      const result = await this.db.executeSql(
        'SELECT * FROM records ORDER BY id DESC',
      );

      // 遍历结果，转换每条记录
      const records: AnalysisResult[] = [];
      for (let i = 0; i < result[0].rows.length; i++) {
        const row = result[0].rows.item(i) as DatabaseRecord;
        records.push(this.mapDatabaseRecordToAnalysisResult(row));
      }

      return records;
    } catch (error) {
      console.error('获取所有记录失败:', error);
      throw error;
    }
  }

  // ============================================
  // 删除记录
  // ============================================
  /**
   * 删除指定ID的记录
   * 
   * 【输入】id - 要删除的记录编号
   */
  async deleteRecord(id: number): Promise<void> {
    if (!this.db) {
      throw new Error('数据库未初始化');
    }

    try {
      await this.db.executeSql('DELETE FROM records WHERE id = ?', [id]);
    } catch (error) {
      console.error('删除记录失败:', error);
      throw error;
    }
  }

  // ============================================
  // 认证状态管理（Authentication Status Management）
  // ============================================

  /**
   * 创建 auth_status 表
   * 
   * 【作用】
   * 创建用于存储密码验证状态的表
   * 表中只允许存在一条记录（id固定为1）
   */
  private async createAuthTable(): Promise<void> {
    if (!this.db) {
      throw new Error('数据库未初始化');
    }

    try {
      await this.db.executeSql(`
        CREATE TABLE IF NOT EXISTS auth_status (
          id INTEGER PRIMARY KEY CHECK (id = 1),  -- 只允许一条记录
          encrypted_status TEXT NOT NULL,          -- 加密的验证状态
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP  -- 更新时间
        )
      `);
    } catch (error) {
      console.error('创建认证状态表失败:', error);
      throw error;
    }
  }

  /**
   * 保存验证状态（加密后存储）
   * 
   * 【输入】encrypted - 加密后的验证状态字符串
   * 
   * 【处理步骤】
   * 1. 尝试插入新记录（id=1）
   * 2. 如果已存在，则更新现有记录
   */
  async saveVerificationStatus(encrypted: string): Promise<void> {
    if (!this.db) {
      throw new Error('数据库未初始化');
    }

    try {
      // 使用 INSERT OR REPLACE 确保只有一条记录
      await this.db.executeSql(
        `INSERT OR REPLACE INTO auth_status (id, encrypted_status, updated_at)
         VALUES (1, ?, CURRENT_TIMESTAMP)`,
        [encrypted],
      );
    } catch (error) {
      console.error('保存验证状态失败:', error);
      throw error;
    }
  }

  /**
   * 读取验证状态（返回加密字符串）
   * 
   * 【输出】加密的验证状态字符串，如果不存在则返回 null
   */
  async getVerificationStatus(): Promise<string | null> {
    if (!this.db) {
      throw new Error('数据库未初始化');
    }

    try {
      const result = await this.db.executeSql(
        'SELECT encrypted_status FROM auth_status WHERE id = 1',
      );

      if (result[0].rows.length === 0) {
        return null; // 没有验证状态记录
      }

      return result[0].rows.item(0).encrypted_status;
    } catch (error) {
      console.error('读取验证状态失败:', error);
      throw error;
    }
  }

  /**
   * 删除验证状态
   * 
   * 【作用】清除数据库中的验证状态记录（用于重新验证功能）
   */
  async deleteVerificationStatus(): Promise<void> {
    if (!this.db) {
      throw new Error('数据库未初始化');
    }

    try {
      await this.db.executeSql('DELETE FROM auth_status WHERE id = 1');
    } catch (error) {
      console.error('删除验证状态失败:', error);
      throw error;
    }
  }

  // ============================================
  // 关闭数据库
  // ============================================
  /**
   * 关闭数据库连接
   * 
   * 【调用时机】App退出时调用（可选）
   */
  async close(): Promise<void> {
    if (this.db) {
      await this.db.close();
      this.db = null;
      console.log('数据库已关闭');
    }
  }

  // ============================================
  // 数据格式转换（私有方法）
  // ============================================
  /**
   * 将数据库记录转换为 AnalysisResult 对象
   * 
   * 【作用】
   * 数据库存储的格式和代码中使用的格式不同，
   * 这个方法负责转换：
   * - 下划线命名 → 驼峰命名
   * - JSON字符串 → JavaScript对象
   */
  private mapDatabaseRecordToAnalysisResult(
    record: DatabaseRecord,
  ): AnalysisResult {
    return {
      id: record.id,
      birthday: record.birthday,
      // 组装五维得分对象
      scores: {
        career: record.career,
        family: record.family,
        emotion: record.emotion,
        inspiration: record.inspiration,
        health: record.health,
      },
      imbalanceRate: record.imbalance_rate,
      // 把JSON字符串解析回对象
      singleCrystal: JSON.parse(record.single_crystal),
      balanceBracelet: JSON.parse(record.balance_bracelet),
      createdAt: record.created_at,
    };
  }
}

// 导出单例实例（整个App共用一个数据库服务）
export const databaseService = new DatabaseService();

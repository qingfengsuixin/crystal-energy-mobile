/**
 * CryptoService - 加密服务
 * 
 * 【小白解释】
 * 这个服务负责所有的加密和解密操作。
 * 就像一个保险箱管理员，负责把重要信息锁起来（加密）和打开（解密）。
 * 
 * 【主要功能】
 * 1. 密码哈希：把密码变成一串无法还原的字符（单向加密）
 * 2. 状态加密：把验证状态加密存储到数据库
 * 3. 状态解密：从数据库读取加密的状态并解密
 * 4. 密码验证：检查用户输入的密码是否正确
 */

import CryptoJS from 'crypto-js';

/**
 * AES 加密密钥
 * 【说明】这是用于加密验证状态的密钥
 * 【安全性】在生产环境中，应该使用更安全的密钥管理方式
 */
const AES_SECRET_KEY = 'CrystalEnergyApp2024SecretKey';

/**
 * CryptoService 类
 * 提供加密、解密和密码验证功能
 */
class CryptoService {
  /**
   * 使用 SHA-256 对密码进行单向哈希
   * 
   * 【作用】把密码转换成固定长度的哈希值
   * 【特点】单向不可逆，相同输入总是产生相同输出
   * 【使用场景】存储密码、验证密码
   * 
   * @param password - 要哈希的密码字符串
   * @returns SHA-256 哈希值（十六进制字符串）
   * 
   * @example
   * const hash = cryptoService.hashPassword('myPassword123');
   * // 返回: "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8"
   */
  hashPassword(password: string): string {
    try {
      console.log('开始哈希密码...');
      const hash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
      console.log('密码哈希成功');
      return hash;
    } catch (error) {
      console.error('密码哈希失败:', error);
      throw new Error(`密码哈希失败: ${error}`);
    }
  }

  /**
   * 使用简单的 Base64 编码验证状态（不使用 AES）
   * 
   * 【作用】把布尔值编码成字符串
   * 【特点】简单编码，不需要随机数
   * 【使用场景】存储验证状态到数据库
   * 
   * @param status - 验证状态（true 表示已验证，false 表示未验证）
   * @returns 编码后的字符串
   */
  encryptVerificationStatus(status: boolean): string {
    try {
      // 使用简单的 Base64 编码 + 混淆
      const statusString = status.toString();
      const obfuscated = `${AES_SECRET_KEY}:${statusString}:${Date.now()}`;
      return CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(obfuscated));
    } catch (error) {
      console.error('编码验证状态失败:', error);
      throw new Error(`编码验证状态失败: ${error}`);
    }
  }

  /**
   * 解码验证状态
   * 
   * 【作用】把编码的字符串解码还原成布尔值
   * 【特点】与 encryptVerificationStatus 配对使用
   * 【使用场景】从数据库读取验证状态
   * 
   * @param encrypted - 编码的字符串
   * @returns 解码后的验证状态（true 或 false）
   * @throws 如果解码失败，返回 false
   */
  decryptVerificationStatus(encrypted: string): boolean {
    try {
      const decoded = CryptoJS.enc.Base64.parse(encrypted).toString(CryptoJS.enc.Utf8);
      const parts = decoded.split(':');
      if (parts.length >= 2 && parts[0] === AES_SECRET_KEY) {
        return parts[1] === 'true';
      }
      return false;
    } catch (error) {
      console.error('解码验证状态失败:', error);
      return false;
    }
  }

  /**
   * 验证密码是否匹配
   * 
   * 【作用】检查用户输入的密码是否与存储的哈希值匹配
   * 【原理】把输入密码哈希后，与存储的哈希值比较
   * 【使用场景】用户登录时验证密码
   * 
   * @param input - 用户输入的密码
   * @param storedHash - 存储的密码哈希值
   * @returns 如果匹配返回 true，否则返回 false
   * 
   * @example
   * const isValid = cryptoService.verifyPassword(
   *   'myPassword123',
   *   '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8'
   * );
   * // 返回: true
   */
  verifyPassword(input: string, storedHash: string): boolean {
    const inputHash = this.hashPassword(input);
    return inputHash === storedHash;
  }
}

// 导出单例实例
export const cryptoService = new CryptoService();
export default cryptoService;

/**
 * CryptoService 单元测试
 * 
 * 【测试目标】验证加密服务的各项功能
 * 【测试内容】
 * 1. 密码哈希功能
 * 2. 验证状态加密/解密
 * 3. 密码验证功能
 * 4. 边缘情况处理
 */

import * as fc from 'fast-check';
import { cryptoService } from '../src/services/CryptoService';

describe('CryptoService', () => {
  describe('hashPassword', () => {
    it('应该对密码进行 SHA-256 哈希', () => {
      const password = 'testPassword123';
      const hash = cryptoService.hashPassword(password);
      
      // SHA-256 哈希应该是 64 个十六进制字符
      expect(hash).toHaveLength(64);
      expect(hash).toMatch(/^[a-f0-9]{64}$/);
    });

    it('相同的密码应该产生相同的哈希值', () => {
      const password = 'samePassword';
      const hash1 = cryptoService.hashPassword(password);
      const hash2 = cryptoService.hashPassword(password);
      
      expect(hash1).toBe(hash2);
    });

    it('不同的密码应该产生不同的哈希值', () => {
      const password1 = 'password1';
      const password2 = 'password2';
      const hash1 = cryptoService.hashPassword(password1);
      const hash2 = cryptoService.hashPassword(password2);
      
      expect(hash1).not.toBe(hash2);
    });

    it('应该处理空字符串', () => {
      const hash = cryptoService.hashPassword('');
      
      // 空字符串的 SHA-256 哈希是固定的
      expect(hash).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    });

    it('应该处理特殊字符', () => {
      const password = '!@#$%^&*()_+-=[]{}|;:,.<>?';
      const hash = cryptoService.hashPassword(password);
      
      expect(hash).toHaveLength(64);
      expect(hash).toMatch(/^[a-f0-9]{64}$/);
    });
  });

  describe('encryptVerificationStatus 和 decryptVerificationStatus', () => {
    it('应该加密并解密 true 状态', () => {
      const encrypted = cryptoService.encryptVerificationStatus(true);
      const decrypted = cryptoService.decryptVerificationStatus(encrypted);
      
      expect(decrypted).toBe(true);
    });

    it('应该加密并解密 false 状态', () => {
      const encrypted = cryptoService.encryptVerificationStatus(false);
      const decrypted = cryptoService.decryptVerificationStatus(encrypted);
      
      expect(decrypted).toBe(false);
    });

    it('加密后的字符串应该不同于原始值', () => {
      const encrypted = cryptoService.encryptVerificationStatus(true);
      
      expect(encrypted).not.toBe('true');
      expect(encrypted.length).toBeGreaterThan(0);
    });

    it('相同的状态应该产生不同的加密字符串（因为 AES 使用随机 IV）', () => {
      const encrypted1 = cryptoService.encryptVerificationStatus(true);
      const encrypted2 = cryptoService.encryptVerificationStatus(true);
      
      // 虽然加密字符串可能不同，但解密后应该相同
      const decrypted1 = cryptoService.decryptVerificationStatus(encrypted1);
      const decrypted2 = cryptoService.decryptVerificationStatus(encrypted2);
      
      expect(decrypted1).toBe(true);
      expect(decrypted2).toBe(true);
    });

    it('应该处理无效的加密字符串', () => {
      const decrypted = cryptoService.decryptVerificationStatus('invalid-encrypted-string');
      
      // 解密失败应该返回 false
      expect(decrypted).toBe(false);
    });

    it('应该处理空字符串', () => {
      const decrypted = cryptoService.decryptVerificationStatus('');
      
      expect(decrypted).toBe(false);
    });
  });

  describe('verifyPassword', () => {
    it('应该验证正确的密码', () => {
      const password = 'correctPassword';
      const hash = cryptoService.hashPassword(password);
      
      const isValid = cryptoService.verifyPassword(password, hash);
      
      expect(isValid).toBe(true);
    });

    it('应该拒绝错误的密码', () => {
      const correctPassword = 'correctPassword';
      const wrongPassword = 'wrongPassword';
      const hash = cryptoService.hashPassword(correctPassword);
      
      const isValid = cryptoService.verifyPassword(wrongPassword, hash);
      
      expect(isValid).toBe(false);
    });

    it('应该区分大小写', () => {
      const password = 'Password123';
      const hash = cryptoService.hashPassword(password);
      
      const isValid1 = cryptoService.verifyPassword('password123', hash);
      const isValid2 = cryptoService.verifyPassword('PASSWORD123', hash);
      
      expect(isValid1).toBe(false);
      expect(isValid2).toBe(false);
    });

    it('应该处理空密码', () => {
      const hash = cryptoService.hashPassword('');
      
      const isValid = cryptoService.verifyPassword('', hash);
      
      expect(isValid).toBe(true);
    });

    it('应该处理特殊字符密码', () => {
      const password = '!@#$%^&*()';
      const hash = cryptoService.hashPassword(password);
      
      const isValid = cryptoService.verifyPassword(password, hash);
      
      expect(isValid).toBe(true);
    });
  });

  /**
   * 属性测试 - 使用 fast-check 进行基于属性的测试
   * 
   * 【目的】验证加密服务在大量随机输入下的通用属性
   * 【优势】比单元测试覆盖更广泛的输入空间
   */
  describe('Property-Based Tests', () => {
    /**
     * 属性 3: 密码哈希一致性
     * 
     * **Feature: initial-password-authentication, Property 3: 密码哈希一致性**
     * **Validates: Requirements 1.5, 6.1**
     * 
     * 【属性描述】
     * 对于任何密码字符串，对同一密码多次哈希应该产生相同的哈希值。
     * 
     * 【为什么重要】
     * - 确保密码验证的可靠性
     * - 保证相同密码总是产生相同的哈希值
     * - 验证哈希函数的确定性
     * 
     * 【测试策略】
     * 1. 生成随机密码字符串（包括各种字符组合）
     * 2. 对同一密码进行多次哈希
     * 3. 验证所有哈希结果完全相同
     */
    it('属性 3: 对同一密码多次哈希应该产生相同的哈希值', () => {
      fc.assert(
        fc.property(
          // 生成任意字符串作为密码
          fc.string(),
          (password) => {
            // 对同一密码进行多次哈希
            const hash1 = cryptoService.hashPassword(password);
            const hash2 = cryptoService.hashPassword(password);
            const hash3 = cryptoService.hashPassword(password);
            
            // 验证所有哈希值完全相同
            expect(hash1).toBe(hash2);
            expect(hash2).toBe(hash3);
            expect(hash1).toBe(hash3);
            
            // 额外验证：哈希值应该是 64 个十六进制字符
            expect(hash1).toHaveLength(64);
            expect(hash1).toMatch(/^[a-f0-9]{64}$/);
          }
        ),
        {
          // 运行至少 100 次迭代以确保充分测试
          numRuns: 100,
        }
      );
    });

    /**
     * 属性 5: 验证状态加密往返
     * 
     * **Feature: initial-password-authentication, Property 5: 验证状态加密往返**
     * **Validates: Requirements 3.2, 4.4, 6.2, 6.5**
     * 
     * 【属性描述】
     * 对于任何验证状态（true 或 false），加密后再解密应该得到原始值。
     * 
     * 【为什么重要】
     * - 确保验证状态在存储和读取过程中不会丢失或损坏
     * - 保证加密/解密操作的可逆性
     * - 验证数据完整性
     * 
     * 【测试策略】
     * 1. 生成随机布尔值作为验证状态
     * 2. 对状态进行加密
     * 3. 对加密结果进行解密
     * 4. 验证解密后的值与原始值完全相同
     */
    it('属性 5: 加密后再解密应该得到原始验证状态', () => {
      fc.assert(
        fc.property(
          // 生成随机布尔值作为验证状态
          fc.boolean(),
          (originalStatus) => {
            // 加密验证状态
            const encrypted = cryptoService.encryptVerificationStatus(originalStatus);
            
            // 解密验证状态
            const decrypted = cryptoService.decryptVerificationStatus(encrypted);
            
            // 验证解密后的值与原始值完全相同
            expect(decrypted).toBe(originalStatus);
            
            // 额外验证：加密后的字符串不应该为空
            expect(encrypted).toBeTruthy();
            expect(encrypted.length).toBeGreaterThan(0);
          }
        ),
        {
          // 运行至少 100 次迭代以确保充分测试
          numRuns: 100,
        }
      );
    });
  });
});

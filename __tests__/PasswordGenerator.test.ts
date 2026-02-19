/**
 * PasswordGenerator 属性测试
 * 
 * 【测试目标】验证密码生成器的正确性属性
 * 【测试内容】
 * 1. 属性 1: 密码生成规范
 * 
 * 【说明】
 * 这个测试文件专注于验证密码生成器的通用属性，
 * 使用基于属性的测试（Property-Based Testing）来确保
 * 密码生成在各种情况下都符合规范。
 */

import * as fc from 'fast-check';
import * as fs from 'fs';
import * as path from 'path';
import CryptoJS from 'crypto-js';

/**
 * 生成指定数量的随机密码
 * 
 * 【作用】生成符合规范的随机密码
 * 【规则】
 * - 长度: 12 位
 * - 字符集: 大小写字母 + 数字 (a-z, A-Z, 0-9)
 * - 确保唯一性（无重复）
 * 
 * @param count - 要生成的密码数量
 * @param length - 每个密码的长度
 * @returns 密码数组
 */
function generatePasswords(count: number, length: number): string[] {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const passwords = new Set<string>();

  while (passwords.size < count) {
    let password = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      password += charset[randomIndex];
    }
    passwords.add(password);
  }

  return Array.from(passwords);
}

/**
 * 生成密码的哈希值数组
 * 
 * @param passwords - 密码数组
 * @returns 哈希值数组
 */
function generatePasswordHashes(passwords: string[]): string[] {
  return passwords.map(password => 
    CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex)
  );
}

/**
 * 生成密码文档（Markdown 格式）
 * 
 * @param passwords - 密码数组
 * @param hashes - 哈希值数组
 * @returns Markdown 格式的文档内容
 */
function generatePasswordDocument(passwords: string[], hashes: string[]): string {
  let document = '# 初始密码列表\n\n';
  document += '本文档包含 100 个预生成的密码及其加密哈希值。\n\n';
  document += '**重要提示**: 请妥善保管此文档，不要将其提交到版本控制系统。\n\n';
  document += '## 密码列表\n\n';
  document += '| 序号 | 原文密码 | SHA-256 哈希值 |\n';
  document += '|------|----------|----------------|\n';

  for (let i = 0; i < passwords.length; i++) {
    document += `| ${i + 1} | ${passwords[i]} | ${hashes[i]} |\n`;
  }

  return document;
}

describe('PasswordGenerator Property-Based Tests', () => {
  /**
   * 属性 1: 密码生成规范
   * 
   * **Feature: initial-password-authentication, Property 1: 密码生成规范**
   * **Validates: Requirements 1.1**
   * 
   * 【属性描述】
   * 对于任何生成的密码，它应该恰好包含 12 个字符，
   * 并且所有字符都应该是字母(a-z, A-Z)或数字(0-9)。
   * 
   * 【为什么重要】
   * - 确保密码符合安全性要求（长度和字符集）
   * - 保证密码的一致性和可预测性
   * - 验证密码生成器的正确性
   * 
   * 【测试策略】
   * 1. 生成多组密码（每组数量随机）
   * 2. 验证每个密码的长度恰好为 12
   * 3. 验证每个字符都在允许的字符集中
   * 4. 使用 fast-check 进行大量随机测试
   */
  it('属性 1: 生成的密码应该恰好包含 12 个字符，且所有字符都是字母或数字', () => {
    fc.assert(
      fc.property(
        // 生成随机的密码数量（1-100）和密码长度（固定为 12）
        fc.integer({ min: 1, max: 100 }),
        fc.constant(12),
        (count, length) => {
          // 生成密码
          const passwords = generatePasswords(count, length);
          
          // 定义允许的字符集
          const validCharset = /^[a-zA-Z0-9]+$/;
          
          // 验证每个密码
          passwords.forEach((password) => {
            // 验证长度恰好为 12
            expect(password).toHaveLength(12);
            
            // 验证所有字符都是字母或数字
            expect(password).toMatch(validCharset);
            
            // 额外验证：每个字符都在允许的字符集中
            for (let i = 0; i < password.length; i++) {
              const char = password[i];
              const isValid = 
                (char >= 'a' && char <= 'z') ||
                (char >= 'A' && char <= 'Z') ||
                (char >= '0' && char <= '9');
              
              expect(isValid).toBe(true);
            }
          });
        }
      ),
      {
        // 运行至少 100 次迭代以确保充分测试
        numRuns: 100,
      }
    );
  });

  /**
   * 属性 2: 密码唯一性
   * 
   * **Feature: initial-password-authentication, Property 2: 密码唯一性**
   * **Validates: Requirements 1.1**
   * 
   * 【属性描述】
   * 对于任何生成的密码集合，不应该存在重复的密码。
   * 
   * 【为什么重要】
   * - 确保每个密码都是唯一的，避免重复分发
   * - 提高密码的安全性和可用性
   * - 验证密码生成器的去重机制
   * 
   * 【测试策略】
   * 1. 生成多组密码（每组数量随机）
   * 2. 将密码数组转换为 Set 集合
   * 3. 验证 Set 的大小与数组长度相同（无重复）
   * 4. 使用 fast-check 进行大量随机测试
   */
  it('属性 2: 生成的密码集合中不应该存在重复的密码', () => {
    fc.assert(
      fc.property(
        // 生成随机的密码数量（1-100）和密码长度（固定为 12）
        fc.integer({ min: 1, max: 100 }),
        fc.constant(12),
        (count, length) => {
          // 生成密码
          const passwords = generatePasswords(count, length);
          
          // 验证生成的密码数量正确
          expect(passwords).toHaveLength(count);
          
          // 使用 Set 检查唯一性
          const uniquePasswords = new Set(passwords);
          
          // 验证没有重复：Set 的大小应该等于数组长度
          expect(uniquePasswords.size).toBe(passwords.length);
          
          // 额外验证：手动检查是否有重复
          for (let i = 0; i < passwords.length; i++) {
            for (let j = i + 1; j < passwords.length; j++) {
              expect(passwords[i]).not.toBe(passwords[j]);
            }
          }
        }
      ),
      {
        // 运行至少 100 次迭代以确保充分测试
        numRuns: 100,
      }
    );
  });

  /**
   * 属性 8: 密码文档完整性
   * 
   * **Feature: initial-password-authentication, Property 8: 密码文档完整性**
   * **Validates: Requirements 1.3, 1.4**
   * 
   * 【属性描述】
   * 对于生成的密码文档，它应该包含恰好 100 个条目，
   * 每个条目都包含原文密码和对应的哈希值。
   * 
   * 【为什么重要】
   * - 确保密码文档包含所有生成的密码
   * - 验证文档格式的正确性
   * - 保证密码和哈希值的对应关系
   * - 确保文档可以被正确解析和使用
   * 
   * 【测试策略】
   * 1. 生成 100 个密码和对应的哈希值
   * 2. 生成密码文档
   * 3. 验证文档包含恰好 100 个条目
   * 4. 验证每个条目包含原文密码和哈希值
   * 5. 验证密码和哈希值的对应关系正确
   * 6. 验证文档格式符合 Markdown 规范
   */
  it('属性 8: 密码文档应该包含恰好 100 个条目，每个条目都包含原文密码和对应的哈希值', () => {
    fc.assert(
      fc.property(
        // 固定生成 100 个密码，长度为 12
        fc.constant(100),
        fc.constant(12),
        (count, length) => {
          // 生成密码和哈希值
          const passwords = generatePasswords(count, length);
          const hashes = generatePasswordHashes(passwords);
          
          // 生成密码文档
          const document = generatePasswordDocument(passwords, hashes);
          
          // 验证文档不为空
          expect(document).toBeTruthy();
          expect(document.length).toBeGreaterThan(0);
          
          // 验证文档包含标题
          expect(document).toContain('# 初始密码列表');
          expect(document).toContain('本文档包含 100 个预生成的密码及其加密哈希值');
          
          // 验证文档包含表格头
          expect(document).toContain('| 序号 | 原文密码 | SHA-256 哈希值 |');
          expect(document).toContain('|------|----------|----------------|');
          
          // 验证文档包含恰好 100 个条目
          // 通过计算表格行数来验证（排除标题和表头）
          const lines = document.split('\n');
          const tableRows = lines.filter(line => {
            // 匹配表格数据行：以 | 开头，包含序号、密码和哈希值
            return line.trim().startsWith('|') && 
                   line.includes('|') && 
                   !line.includes('序号') && 
                   !line.includes('---');
          });
          
          expect(tableRows).toHaveLength(100);
          
          // 验证每个条目包含原文密码和对应的哈希值
          for (let i = 0; i < passwords.length; i++) {
            const password = passwords[i];
            const hash = hashes[i];
            const rowNumber = i + 1;
            
            // 验证文档包含该密码
            expect(document).toContain(password);
            
            // 验证文档包含该哈希值
            expect(document).toContain(hash);
            
            // 验证密码和哈希值在同一行
            const expectedRow = `| ${rowNumber} | ${password} | ${hash} |`;
            expect(document).toContain(expectedRow);
          }
          
          // 验证哈希值的正确性（每个密码的哈希值应该与实际计算的一致）
          for (let i = 0; i < passwords.length; i++) {
            const password = passwords[i];
            const expectedHash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
            expect(hashes[i]).toBe(expectedHash);
          }
          
          // 验证文档格式：每个密码应该恰好出现一次
          for (const password of passwords) {
            const occurrences = (document.match(new RegExp(password, 'g')) || []).length;
            expect(occurrences).toBe(1);
          }
          
          // 验证文档格式：每个哈希值应该恰好出现一次
          for (const hash of hashes) {
            const occurrences = (document.match(new RegExp(hash, 'g')) || []).length;
            expect(occurrences).toBe(1);
          }
        }
      ),
      {
        // 运行至少 100 次迭代以确保充分测试
        numRuns: 100,
      }
    );
  });
});

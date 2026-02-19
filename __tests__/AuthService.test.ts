/**
 * AuthService 测试
 * 
 * 【测试目标】验证认证服务的密码验证功能
 * 【测试内容】
 * 1. 密码验证正确性（属性测试）
 * 2. 验证状态管理（单元测试）
 */

import * as fc from 'fast-check';
import { authService } from '../src/services/AuthService';
import { cryptoService } from '../src/services/CryptoService';
import { databaseService } from '../src/services/DatabaseService';

// Mock react-native-sqlite-storage
jest.mock('react-native-sqlite-storage', () => {
  const mockDB = {
    executeSql: jest.fn(),
    close: jest.fn(),
  };

  return {
    DEBUG: jest.fn(),
    enablePromise: jest.fn(),
    openDatabase: jest.fn(() => Promise.resolve(mockDB)),
    __mockDB: mockDB,
  };
});

// 有效密码列表（从 passwords.md 中提取的前10个密码用于测试）
const VALID_TEST_PASSWORDS = [
  'B60VUHV0uTUG',
  'NMvGWLsqUvYZ',
  'FPnYNNmoAK8Z',
  '6mxcQOx7MQvs',
  'e25BTUg1Sbhf',
  'NdB8ZF90FMWk',
  'dlGO9UfxQnN2',
  '4xayVb2ZxGCA',
  'R6ftfFYsOgtC',
  'T2XINmDB9iWv',
];

describe('AuthService', () => {
  let mockDB: any;

  beforeEach(async () => {
    // 获取 mock 数据库实例
    const SQLite = require('react-native-sqlite-storage');
    mockDB = SQLite.__mockDB;
    jest.clearAllMocks();

    // 初始化数据库
    await databaseService.initialize();
  });
  /**
   * 属性测试 - 使用 fast-check 进行基于属性的测试
   * 
   * 【目的】验证认证服务在大量随机输入下的通用属性
   * 【优势】比单元测试覆盖更广泛的输入空间
   */
  describe('Property-Based Tests', () => {
    /**
     * 属性 4: 密码验证正确性
     * 
     * **Feature: initial-password-authentication, Property 4: 密码验证正确性**
     * **Validates: Requirements 3.1, 6.3**
     * 
     * 【属性描述】
     * 对于任何有效的密码，使用该密码进行验证应该返回成功；
     * 对于任何不在有效密码列表中的字符串，验证应该返回失败。
     * 
     * 【为什么重要】
     * - 确保所有有效密码都能通过验证
     * - 确保无效密码都会被拒绝
     * - 保证密码验证的准确性和安全性
     * 
     * 【测试策略】
     * 1. 测试有效密码：从有效密码列表中随机选择密码进行验证
     * 2. 测试无效密码：生成不在有效列表中的随机字符串进行验证
     * 3. 验证有效密码返回 true，无效密码返回 false
     */
    describe('属性 4: 密码验证正确性', () => {
      it('应该接受所有有效密码', async () => {
        await fc.assert(
          fc.asyncProperty(
            // 从有效密码列表中随机选择一个密码
            fc.constantFrom(...VALID_TEST_PASSWORDS),
            async (validPassword) => {
              // 验证有效密码应该返回 true
              const result = await authService.verifyPassword(validPassword);
              expect(result).toBe(true);
            }
          ),
          {
            // 运行至少 100 次迭代以确保充分测试
            numRuns: 100,
          }
        );
      });

      it('应该拒绝所有无效密码', async () => {
        // 获取所有有效密码的哈希值集合
        const validHashes = new Set(authService.getValidPasswordHashes());

        await fc.assert(
          fc.asyncProperty(
            // 生成随机字符串作为无效密码
            // 使用字母数字字符，长度在 1-20 之间
            fc.string({
              minLength: 1,
              maxLength: 20,
              unit: fc.constantFrom(
                ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('')
              ),
            }).filter((password) => {
              // 过滤掉有效密码
              // 检查这个密码的哈希是否在有效哈希列表中
              const hash = cryptoService.hashPassword(password);
              return !validHashes.has(hash);
            }),
            async (invalidPassword) => {
              // 验证无效密码应该返回 false
              const result = await authService.verifyPassword(invalidPassword);
              expect(result).toBe(false);
            }
          ),
          {
            // 运行至少 100 次迭代以确保充分测试
            numRuns: 100,
          }
        );
      });

      it('应该正确区分有效和无效密码（混合测试）', async () => {
        await fc.assert(
          fc.asyncProperty(
            // 生成一个布尔值来决定使用有效还是无效密码
            fc.boolean(),
            // 有效密码
            fc.constantFrom(...VALID_TEST_PASSWORDS),
            // 无效密码（简单的随机字符串，不太可能碰撞）
            fc.string({
              minLength: 1,
              maxLength: 15,
            }).filter((s) => !VALID_TEST_PASSWORDS.includes(s)),
            async (useValidPassword, validPassword, invalidPassword) => {
              const passwordToTest = useValidPassword ? validPassword : invalidPassword;
              const result = await authService.verifyPassword(passwordToTest);
              
              // 验证结果应该与密码是否有效一致
              expect(result).toBe(useValidPassword);
            }
          ),
          {
            // 运行至少 100 次迭代以确保充分测试
            numRuns: 100,
          }
        );
      });
    });

    /**
     * 属性 7: 验证状态持久化
     * 
     * **Feature: initial-password-authentication, Property 7: 验证状态持久化**
     * **Validates: Requirements 3.2, 4.1**
     * 
     * 【属性描述】
     * 对于任何验证成功的操作，验证状态应该被持久化到数据库，
     * 并且在应用重启后仍然可以读取。
     * 
     * 【为什么重要】
     * - 确保用户不需要每次启动应用都重新输入密码
     * - 验证数据库存储和读取的正确性
     * - 保证验证状态在应用生命周期中的持久性
     * 
     * 【测试策略】
     * 1. 随机生成验证状态（true 或 false）
     * 2. 使用 setVerificationStatus 保存状态
     * 3. 使用 getVerificationStatus 读取状态
     * 4. 验证读取的状态与保存的状态一致
     */
    describe('属性 7: 验证状态持久化', () => {
      it('应该正确持久化和读取验证状态', async () => {
        await fc.assert(
          fc.asyncProperty(
            // 生成随机布尔值作为验证状态
            fc.boolean(),
            async (verificationStatus) => {
              // Mock 数据库保存操作
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([{rowsAffected: 1}])
              );

              // 保存验证状态
              await authService.setVerificationStatus(verificationStatus);
              
              // Mock 数据库读取操作
              const encryptedStatus = cryptoService.encryptVerificationStatus(verificationStatus);
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([
                  {
                    rows: {
                      length: 1,
                      item: () => ({encrypted_status: encryptedStatus})
                    }
                  }
                ])
              );

              // 读取验证状态
              const retrievedStatus = await authService.getVerificationStatus();
              
              // 验证读取的状态与保存的状态一致
              expect(retrievedStatus).toBe(verificationStatus);
            }
          ),
          {
            // 运行至少 100 次迭代以确保充分测试
            numRuns: 100,
          }
        );
      });

      it('应该在多次设置后保持最新状态', async () => {
        await fc.assert(
          fc.asyncProperty(
            // 生成一个布尔值数组，模拟多次状态变更
            fc.array(fc.boolean(), { minLength: 1, maxLength: 10 }),
            async (statusSequence) => {
              // 依次设置每个状态
              for (const status of statusSequence) {
                // Mock 数据库保存操作
                mockDB.executeSql.mockImplementationOnce(() =>
                  Promise.resolve([{rowsAffected: 1}])
                );
                await authService.setVerificationStatus(status);
              }
              
              // Mock 数据库读取操作（返回最后一个状态）
              const lastStatus = statusSequence[statusSequence.length - 1];
              const encryptedStatus = cryptoService.encryptVerificationStatus(lastStatus);
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([
                  {
                    rows: {
                      length: 1,
                      item: () => ({encrypted_status: encryptedStatus})
                    }
                  }
                ])
              );

              // 读取最终状态
              const finalStatus = await authService.getVerificationStatus();
              
              // 验证最终状态应该等于最后一次设置的状态
              const expectedStatus = statusSequence[statusSequence.length - 1];
              expect(finalStatus).toBe(expectedStatus);
            }
          ),
          {
            // 运行至少 100 次迭代以确保充分测试
            numRuns: 100,
          }
        );
      });

      it('应该在状态变更后正确更新（true -> false -> true）', async () => {
        await fc.assert(
          fc.asyncProperty(
            // 生成三个布尔值，测试状态变更序列
            fc.boolean(),
            fc.boolean(),
            fc.boolean(),
            async (status1, status2, status3) => {
              // 设置第一个状态
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([{rowsAffected: 1}])
              );
              await authService.setVerificationStatus(status1);
              
              const encrypted1 = cryptoService.encryptVerificationStatus(status1);
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([
                  {
                    rows: {
                      length: 1,
                      item: () => ({encrypted_status: encrypted1})
                    }
                  }
                ])
              );
              const retrieved1 = await authService.getVerificationStatus();
              expect(retrieved1).toBe(status1);
              
              // 设置第二个状态
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([{rowsAffected: 1}])
              );
              await authService.setVerificationStatus(status2);
              
              const encrypted2 = cryptoService.encryptVerificationStatus(status2);
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([
                  {
                    rows: {
                      length: 1,
                      item: () => ({encrypted_status: encrypted2})
                    }
                  }
                ])
              );
              const retrieved2 = await authService.getVerificationStatus();
              expect(retrieved2).toBe(status2);
              
              // 设置第三个状态
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([{rowsAffected: 1}])
              );
              await authService.setVerificationStatus(status3);
              
              const encrypted3 = cryptoService.encryptVerificationStatus(status3);
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([
                  {
                    rows: {
                      length: 1,
                      item: () => ({encrypted_status: encrypted3})
                    }
                  }
                ])
              );
              const retrieved3 = await authService.getVerificationStatus();
              expect(retrieved3).toBe(status3);
            }
          ),
          {
            // 运行至少 100 次迭代以确保充分测试
            numRuns: 100,
          }
        );
      });
    });

    /**
     * 属性 10: 验证状态清除
     * 
     * **Feature: initial-password-authentication, Property 10: 验证状态清除**
     * **Validates: Requirements 5.2**
     * 
     * 【属性描述】
     * 对于任何已验证的状态，调用清除操作后，数据库中不应该存在验证状态记录。
     * 
     * 【为什么重要】
     * - 确保用户可以主动清除验证状态
     * - 验证重新验证功能的正确性
     * - 保证清除操作的完整性和可靠性
     * 
     * 【测试策略】
     * 1. 随机生成验证状态（true 或 false）
     * 2. 使用 setVerificationStatus 保存状态
     * 3. 调用 clearVerificationStatus 清除状态
     * 4. 使用 getVerificationStatus 读取状态
     * 5. 验证读取的状态为 false（不存在记录）
     */
    describe('属性 10: 验证状态清除', () => {
      it('应该在清除后无法读取到验证状态', async () => {
        await fc.assert(
          fc.asyncProperty(
            // 生成随机布尔值作为初始验证状态
            fc.boolean(),
            async (initialStatus) => {
              // Mock 数据库保存操作
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([{rowsAffected: 1}])
              );

              // 设置初始验证状态
              await authService.setVerificationStatus(initialStatus);
              
              // Mock 数据库删除操作
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([{rowsAffected: 1}])
              );

              // 清除验证状态
              await authService.clearVerificationStatus();
              
              // Mock 数据库读取操作（返回空结果，表示记录不存在）
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([
                  {
                    rows: {
                      length: 0,
                      item: () => null
                    }
                  }
                ])
              );

              // 读取验证状态
              const retrievedStatus = await authService.getVerificationStatus();
              
              // 验证清除后状态应该为 false（不存在记录）
              expect(retrievedStatus).toBe(false);
            }
          ),
          {
            // 运行至少 100 次迭代以确保充分测试
            numRuns: 100,
          }
        );
      });

      it('应该能够多次清除而不出错', async () => {
        await fc.assert(
          fc.asyncProperty(
            // 生成随机布尔值作为初始验证状态
            fc.boolean(),
            // 生成清除次数（1-5次）
            fc.integer({ min: 1, max: 5 }),
            async (initialStatus, clearCount) => {
              // Mock 数据库保存操作
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([{rowsAffected: 1}])
              );

              // 设置初始验证状态
              await authService.setVerificationStatus(initialStatus);
              
              // 多次清除验证状态
              for (let i = 0; i < clearCount; i++) {
                // Mock 数据库删除操作
                mockDB.executeSql.mockImplementationOnce(() =>
                  Promise.resolve([{rowsAffected: i === 0 ? 1 : 0}]) // 第一次删除成功，后续没有记录可删
                );
                
                // 清除操作不应该抛出错误
                await expect(authService.clearVerificationStatus()).resolves.not.toThrow();
              }
              
              // Mock 数据库读取操作（返回空结果）
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([
                  {
                    rows: {
                      length: 0,
                      item: () => null
                    }
                  }
                ])
              );

              // 最终状态应该为 false
              const finalStatus = await authService.getVerificationStatus();
              expect(finalStatus).toBe(false);
            }
          ),
          {
            // 运行至少 100 次迭代以确保充分测试
            numRuns: 100,
          }
        );
      });

      it('应该在清除后能够重新设置验证状态', async () => {
        await fc.assert(
          fc.asyncProperty(
            // 生成两个随机布尔值：初始状态和重新设置的状态
            fc.boolean(),
            fc.boolean(),
            async (initialStatus, newStatus) => {
              // 设置初始验证状态
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([{rowsAffected: 1}])
              );
              await authService.setVerificationStatus(initialStatus);
              
              // 清除验证状态
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([{rowsAffected: 1}])
              );
              await authService.clearVerificationStatus();
              
              // 验证清除后状态为 false
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([
                  {
                    rows: {
                      length: 0,
                      item: () => null
                    }
                  }
                ])
              );
              const clearedStatus = await authService.getVerificationStatus();
              expect(clearedStatus).toBe(false);
              
              // 重新设置验证状态
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([{rowsAffected: 1}])
              );
              await authService.setVerificationStatus(newStatus);
              
              // 验证新状态已正确设置
              const encryptedNewStatus = cryptoService.encryptVerificationStatus(newStatus);
              mockDB.executeSql.mockImplementationOnce(() =>
                Promise.resolve([
                  {
                    rows: {
                      length: 1,
                      item: () => ({encrypted_status: encryptedNewStatus})
                    }
                  }
                ])
              );
              const retrievedStatus = await authService.getVerificationStatus();
              expect(retrievedStatus).toBe(newStatus);
            }
          ),
          {
            // 运行至少 100 次迭代以确保充分测试
            numRuns: 100,
          }
        );
      });

      it('应该在清除不存在的状态时不抛出错误', async () => {
        await fc.assert(
          fc.asyncProperty(
            // 生成随机次数（1-3次）
            fc.integer({ min: 1, max: 3 }),
            async (clearCount) => {
              // 在没有设置状态的情况下直接清除
              for (let i = 0; i < clearCount; i++) {
                // Mock 数据库删除操作（没有记录可删）
                mockDB.executeSql.mockImplementationOnce(() =>
                  Promise.resolve([{rowsAffected: 0}])
                );
                
                // 清除操作不应该抛出错误
                await expect(authService.clearVerificationStatus()).resolves.not.toThrow();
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
  });

  /**
   * 单元测试 - 测试特定示例和边缘情况
   * 
   * 注意：这些单元测试补充属性测试，验证特定的边缘情况
   */
  describe('Unit Tests', () => {
    describe('verifyPassword', () => {
      it('应该验证已知的有效密码', async () => {
        const result = await authService.verifyPassword('B60VUHV0uTUG');
        expect(result).toBe(true);
      });

      it('应该拒绝已知的无效密码', async () => {
        const result = await authService.verifyPassword('InvalidPassword123');
        expect(result).toBe(false);
      });

      it('应该拒绝空字符串', async () => {
        const result = await authService.verifyPassword('');
        expect(result).toBe(false);
      });

      it('应该区分大小写', async () => {
        // 使用有效密码的小写版本（应该失败）
        const result = await authService.verifyPassword('b60vuhv0utug');
        expect(result).toBe(false);
      });

      it('应该拒绝接近但不完全匹配的密码', async () => {
        // 有效密码: B60VUHV0uTUG
        // 测试相似但不同的密码
        const result1 = await authService.verifyPassword('B60VUHV0uTUG1'); // 多一个字符
        const result2 = await authService.verifyPassword('B60VUHV0uTU'); // 少一个字符
        const result3 = await authService.verifyPassword('B60VUHV0uTUH'); // 最后一个字符不同
        
        expect(result1).toBe(false);
        expect(result2).toBe(false);
        expect(result3).toBe(false);
      });
    });

    describe('getValidPasswordHashes', () => {
      it('应该返回有效密码哈希数组', () => {
        const hashes = authService.getValidPasswordHashes();
        
        expect(Array.isArray(hashes)).toBe(true);
        expect(hashes.length).toBe(100);
        
        // 验证每个哈希值都是 64 个十六进制字符
        hashes.forEach((hash) => {
          expect(hash).toHaveLength(64);
          expect(hash).toMatch(/^[a-f0-9]{64}$/);
        });
      });

      it('应该返回数组的副本（不可修改原数组）', () => {
        const hashes1 = authService.getValidPasswordHashes();
        const hashes2 = authService.getValidPasswordHashes();
        
        // 修改返回的数组不应该影响原数组
        hashes1.push('test');
        
        expect(hashes1.length).toBe(101);
        expect(hashes2.length).toBe(100);
      });
    });

    describe('setVerificationStatus and getVerificationStatus', () => {
      it('应该成功保存和读取验证状态 true', async () => {
        // Mock 数据库保存操作
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([{rowsAffected: 1}])
        );

        // 保存验证状态为 true
        await authService.setVerificationStatus(true);
        
        // Mock 数据库读取操作
        const encryptedStatus = cryptoService.encryptVerificationStatus(true);
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([
            {
              rows: {
                length: 1,
                item: () => ({encrypted_status: encryptedStatus})
              }
            }
          ])
        );

        // 读取验证状态
        const retrievedStatus = await authService.getVerificationStatus();
        
        // 验证读取的状态为 true
        expect(retrievedStatus).toBe(true);
      });

      it('应该成功保存和读取验证状态 false', async () => {
        // Mock 数据库保存操作
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([{rowsAffected: 1}])
        );

        // 保存验证状态为 false
        await authService.setVerificationStatus(false);
        
        // Mock 数据库读取操作
        const encryptedStatus = cryptoService.encryptVerificationStatus(false);
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([
            {
              rows: {
                length: 1,
                item: () => ({encrypted_status: encryptedStatus})
              }
            }
          ])
        );

        // 读取验证状态
        const retrievedStatus = await authService.getVerificationStatus();
        
        // 验证读取的状态为 false
        expect(retrievedStatus).toBe(false);
      });

      it('应该在数据库中没有记录时返回 false', async () => {
        // Mock 数据库读取操作（返回空结果）
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([
            {
              rows: {
                length: 0,
                item: () => null
              }
            }
          ])
        );

        // 读取验证状态
        const retrievedStatus = await authService.getVerificationStatus();
        
        // 验证返回 false（未验证状态）
        expect(retrievedStatus).toBe(false);
      });

      it('应该在数据库读取错误时返回 false', async () => {
        // Mock 数据库读取操作抛出错误
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.reject(new Error('Database read error'))
        );

        // 读取验证状态
        const retrievedStatus = await authService.getVerificationStatus();
        
        // 验证返回 false（默认未验证状态）
        expect(retrievedStatus).toBe(false);
      });

      it('应该在数据库保存错误时抛出错误', async () => {
        // Mock 数据库保存操作抛出错误
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.reject(new Error('Database write error'))
        );

        // 保存验证状态应该抛出错误
        await expect(authService.setVerificationStatus(true)).rejects.toThrow();
      });
    });

    describe('clearVerificationStatus', () => {
      it('应该成功清除验证状态', async () => {
        // 先设置验证状态
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([{rowsAffected: 1}])
        );
        await authService.setVerificationStatus(true);
        
        // Mock 数据库删除操作
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([{rowsAffected: 1}])
        );

        // 清除验证状态
        await authService.clearVerificationStatus();
        
        // Mock 数据库读取操作（返回空结果）
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.resolve([
            {
              rows: {
                length: 0,
                item: () => null
              }
            }
          ])
        );

        // 验证清除后状态为 false
        const retrievedStatus = await authService.getVerificationStatus();
        expect(retrievedStatus).toBe(false);
      });

      it('应该在数据库删除错误时抛出错误', async () => {
        // Mock 数据库删除操作抛出错误
        mockDB.executeSql.mockImplementationOnce(() =>
          Promise.reject(new Error('Database delete error'))
        );

        // 清除验证状态应该抛出错误
        await expect(authService.clearVerificationStatus()).rejects.toThrow();
      });
    });
  });
});

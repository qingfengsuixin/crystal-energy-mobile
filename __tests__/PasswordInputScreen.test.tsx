/**
 * PasswordInputScreen 单元测试
 * 
 * 【测试目标】验证密码输入界面的功能
 * 【测试内容】
 * 1. 组件渲染
 * 2. 密码可见性切换
 * 3. 提交按钮点击
 * 4. 空密码提示
 * 5. 错误提示显示
 */

import React from 'react';
import {render, fireEvent, waitFor} from '@testing-library/react-native';
import * as fc from 'fast-check';
import {PasswordInputScreen} from '../src/screens/PasswordInputScreen';
import {authService} from '../src/services/AuthService';
import {cryptoService} from '../src/services/CryptoService';

// Mock AuthService
jest.mock('../src/services/AuthService', () => ({
  authService: {
    verifyPassword: jest.fn(),
    setVerificationStatus: jest.fn(),
    getValidPasswordHashes: jest.fn(() => {
      // Return the actual valid password hashes for testing
      const {authService: realAuthService} = jest.requireActual('../src/services/AuthService');
      return realAuthService.getValidPasswordHashes();
    }),
  },
}));

describe('PasswordInputScreen', () => {
  // 清除所有 mock
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('组件渲染', () => {
    it('应该渲染标题和副标题', () => {
      const mockCallback = jest.fn();
      const {getByText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      expect(getByText('请输入密码')).toBeTruthy();
      expect(getByText('输入有效密码以使用应用')).toBeTruthy();
    });

    it('应该渲染密码输入框', () => {
      const mockCallback = jest.fn();
      const {getByPlaceholderText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      expect(getByPlaceholderText('请输入密码')).toBeTruthy();
    });

    it('应该渲染提交按钮', () => {
      const mockCallback = jest.fn();
      const {getByText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      expect(getByText('确认')).toBeTruthy();
    });

    it('应该渲染密码可见性切换按钮', () => {
      const mockCallback = jest.fn();
      const {getByText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      // 眼睛图标应该存在
      expect(getByText('👁️‍🗨️')).toBeTruthy();
    });
  });

  describe('密码可见性切换', () => {
    it('应该在点击眼睛图标时切换密码可见性', () => {
      const mockCallback = jest.fn();
      const {getByText, getByPlaceholderText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      const passwordInput = getByPlaceholderText('请输入密码');
      const eyeButton = getByText('👁️‍🗨️');

      // 初始状态：密码应该是隐藏的
      expect(passwordInput.props.secureTextEntry).toBe(true);

      // 点击眼睛图标
      fireEvent.press(eyeButton);

      // 密码应该变为可见
      expect(passwordInput.props.secureTextEntry).toBe(false);

      // 再次点击眼睛图标
      const eyeButtonVisible = getByText('👁️');
      fireEvent.press(eyeButtonVisible);

      // 密码应该变回隐藏
      expect(passwordInput.props.secureTextEntry).toBe(true);
    });

    it('应该在切换可见性时保持输入的密码', () => {
      const mockCallback = jest.fn();
      const {getByText, getByPlaceholderText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      const passwordInput = getByPlaceholderText('请输入密码');
      const eyeButton = getByText('👁️‍🗨️');

      // 输入密码
      fireEvent.changeText(passwordInput, 'TestPassword123');

      // 切换可见性
      fireEvent.press(eyeButton);

      // 密码值应该保持不变
      expect(passwordInput.props.value).toBe('TestPassword123');
    });
  });

  describe('空密码提示', () => {
    it('应该在提交空密码时显示提示', async () => {
      const mockCallback = jest.fn();
      const {getByText, getAllByText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      const submitButton = getByText('确认');

      // 点击提交按钮（密码为空）
      fireEvent.press(submitButton);

      // 应该显示错误提示（"请输入密码"会出现两次：标题和错误提示）
      await waitFor(() => {
        const elements = getAllByText('请输入密码');
        expect(elements.length).toBe(2); // 标题 + 错误提示
      });

      // 不应该调用验证服务
      expect(authService.verifyPassword).not.toHaveBeenCalled();

      // 不应该触发成功回调
      expect(mockCallback).not.toHaveBeenCalled();
    });

    it('应该在提交只包含空格的密码时显示提示', async () => {
      const mockCallback = jest.fn();
      const {getByText, getByPlaceholderText, getAllByText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      const passwordInput = getByPlaceholderText('请输入密码');
      const submitButton = getByText('确认');

      // 输入只包含空格的密码
      fireEvent.changeText(passwordInput, '   ');

      // 点击提交按钮
      fireEvent.press(submitButton);

      // 应该显示错误提示（"请输入密码"会出现两次：标题和错误提示）
      await waitFor(() => {
        const elements = getAllByText('请输入密码');
        expect(elements.length).toBe(2); // 标题 + 错误提示
      });

      // 不应该调用验证服务
      expect(authService.verifyPassword).not.toHaveBeenCalled();
    });

    it('应该在输入密码后清除空密码提示', async () => {
      const mockCallback = jest.fn();
      const {getByText, getByPlaceholderText, getAllByText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      const passwordInput = getByPlaceholderText('请输入密码');
      const submitButton = getByText('确认');

      // 点击提交按钮（密码为空）
      fireEvent.press(submitButton);

      // 应该显示错误提示（"请输入密码"会出现两次：标题和错误提示）
      await waitFor(() => {
        const elements = getAllByText('请输入密码');
        expect(elements.length).toBe(2); // 标题 + 错误提示
      });

      // 输入密码
      fireEvent.changeText(passwordInput, 'TestPassword');

      // 错误提示应该消失（只剩标题）
      await waitFor(() => {
        const elements = getAllByText('请输入密码');
        expect(elements.length).toBe(1); // 只有标题
      });
    });
  });

  describe('提交按钮点击', () => {
    it('应该在密码正确时调用验证服务并触发成功回调', async () => {
      const mockCallback = jest.fn();
      (authService.verifyPassword as jest.Mock).mockResolvedValue(true);
      (authService.setVerificationStatus as jest.Mock).mockResolvedValue(undefined);

      const {getByText, getByPlaceholderText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      const passwordInput = getByPlaceholderText('请输入密码');
      const submitButton = getByText('确认');

      // 输入密码
      fireEvent.changeText(passwordInput, 'ValidPassword123');

      // 点击提交按钮
      fireEvent.press(submitButton);

      // 应该调用验证服务
      await waitFor(() => {
        expect(authService.verifyPassword).toHaveBeenCalledWith('ValidPassword123');
      });

      // 应该保存验证状态
      await waitFor(() => {
        expect(authService.setVerificationStatus).toHaveBeenCalledWith(true);
      });

      // 应该触发成功回调
      await waitFor(() => {
        expect(mockCallback).toHaveBeenCalled();
      });
    });

    it('应该在密码错误时显示错误提示', async () => {
      const mockCallback = jest.fn();
      (authService.verifyPassword as jest.Mock).mockResolvedValue(false);

      const {getByText, getByPlaceholderText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      const passwordInput = getByPlaceholderText('请输入密码');
      const submitButton = getByText('确认');

      // 输入密码
      fireEvent.changeText(passwordInput, 'InvalidPassword');

      // 点击提交按钮
      fireEvent.press(submitButton);

      // 应该调用验证服务
      await waitFor(() => {
        expect(authService.verifyPassword).toHaveBeenCalledWith('InvalidPassword');
      });

      // 应该显示错误提示
      await waitFor(() => {
        expect(getByText('密码错误无法使用')).toBeTruthy();
      });

      // 不应该触发成功回调
      expect(mockCallback).not.toHaveBeenCalled();

      // 不应该保存验证状态
      expect(authService.setVerificationStatus).not.toHaveBeenCalled();
    });

    it('应该在密码错误后清空输入框', async () => {
      const mockCallback = jest.fn();
      (authService.verifyPassword as jest.Mock).mockResolvedValue(false);

      const {getByText, getByPlaceholderText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      const passwordInput = getByPlaceholderText('请输入密码');
      const submitButton = getByText('确认');

      // 输入密码
      fireEvent.changeText(passwordInput, 'InvalidPassword');

      // 点击提交按钮
      fireEvent.press(submitButton);

      // 等待验证完成
      await waitFor(() => {
        expect(authService.verifyPassword).toHaveBeenCalled();
      });

      // 密码输入框应该被清空
      await waitFor(() => {
        expect(passwordInput.props.value).toBe('');
      });
    });

    it('应该在验证过程中显示加载状态', async () => {
      const mockCallback = jest.fn();
      let resolveVerify: (value: boolean) => void;
      const verifyPromise = new Promise<boolean>((resolve) => {
        resolveVerify = resolve;
      });
      (authService.verifyPassword as jest.Mock).mockReturnValue(verifyPromise);

      const {getByText, getByPlaceholderText, queryByText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      const passwordInput = getByPlaceholderText('请输入密码');
      const submitButton = getByText('确认');

      // 输入密码
      fireEvent.changeText(passwordInput, 'TestPassword');

      // 点击提交按钮
      fireEvent.press(submitButton);

      // 验证过程中，提交按钮文本应该消失（显示加载指示器）
      await waitFor(() => {
        expect(queryByText('确认')).toBeNull();
      });

      // 输入框应该被禁用
      expect(passwordInput.props.editable).toBe(false);

      // 完成验证
      resolveVerify!(true);

      // 等待验证完成
      await waitFor(() => {
        expect(mockCallback).toHaveBeenCalled();
      });
    });

    it('应该在验证失败时处理错误', async () => {
      const mockCallback = jest.fn();
      (authService.verifyPassword as jest.Mock).mockRejectedValue(
        new Error('Network error')
      );

      const {getByText, getByPlaceholderText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      const passwordInput = getByPlaceholderText('请输入密码');
      const submitButton = getByText('确认');

      // 输入密码
      fireEvent.changeText(passwordInput, 'TestPassword');

      // 点击提交按钮
      fireEvent.press(submitButton);

      // 应该显示错误提示
      await waitFor(() => {
        expect(getByText('验证失败，请重试')).toBeTruthy();
      });

      // 不应该触发成功回调
      expect(mockCallback).not.toHaveBeenCalled();
    });
  });

  describe('错误提示显示', () => {
    it('应该在输入密码时清除错误提示', async () => {
      const mockCallback = jest.fn();
      (authService.verifyPassword as jest.Mock).mockResolvedValue(false);

      const {getByText, getByPlaceholderText, queryByText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      const passwordInput = getByPlaceholderText('请输入密码');
      const submitButton = getByText('确认');

      // 输入密码
      fireEvent.changeText(passwordInput, 'InvalidPassword');

      // 点击提交按钮
      fireEvent.press(submitButton);

      // 应该显示错误提示
      await waitFor(() => {
        expect(getByText('密码错误无法使用')).toBeTruthy();
      });

      // 输入新密码
      fireEvent.changeText(passwordInput, 'NewPassword');

      // 错误提示应该消失
      await waitFor(() => {
        expect(queryByText('密码错误无法使用')).toBeNull();
      });
    });

    it('应该在多次错误后仍然显示正确的错误提示', async () => {
      const mockCallback = jest.fn();
      (authService.verifyPassword as jest.Mock).mockResolvedValue(false);

      const {getByText, getByPlaceholderText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      const passwordInput = getByPlaceholderText('请输入密码');
      let submitButton = getByText('确认');

      // 第一次尝试
      fireEvent.changeText(passwordInput, 'WrongPassword1');
      fireEvent.press(submitButton);

      // 等待第一次验证完成并显示错误
      await waitFor(() => {
        expect(getByText('密码错误无法使用')).toBeTruthy();
      }, {timeout: 2000});

      // 等待密码输入框被清空
      await waitFor(() => {
        expect(passwordInput.props.value).toBe('');
      });

      // 清除 mock 调用记录
      jest.clearAllMocks();
      (authService.verifyPassword as jest.Mock).mockResolvedValue(false);

      // 第二次尝试（输入新密码）
      fireEvent.changeText(passwordInput, 'WrongPassword2');
      
      // 重新获取提交按钮（因为状态可能已更新）
      submitButton = getByText('确认');
      fireEvent.press(submitButton);

      // 等待第二次验证完成
      await waitFor(() => {
        expect(authService.verifyPassword).toHaveBeenCalledWith('WrongPassword2');
      }, {timeout: 2000});

      await waitFor(() => {
        expect(getByText('密码错误无法使用')).toBeTruthy();
      });

      // 验证服务应该被调用一次（因为我们清除了 mock）
      expect(authService.verifyPassword).toHaveBeenCalledTimes(1);
    });
  });

  describe('输入框属性', () => {
    it('应该设置正确的输入框属性', () => {
      const mockCallback = jest.fn();
      const {getByPlaceholderText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      const passwordInput = getByPlaceholderText('请输入密码');

      // 验证输入框属性
      expect(passwordInput.props.secureTextEntry).toBe(true);
      expect(passwordInput.props.autoCapitalize).toBe('none');
      expect(passwordInput.props.autoCorrect).toBe(false);
      expect(passwordInput.props.editable).toBe(true);
    });

    it('应该在验证过程中禁用输入框', async () => {
      const mockCallback = jest.fn();
      let resolveVerify: (value: boolean) => void;
      const verifyPromise = new Promise<boolean>((resolve) => {
        resolveVerify = resolve;
      });
      (authService.verifyPassword as jest.Mock).mockReturnValue(verifyPromise);

      const {getByText, getByPlaceholderText} = render(
        <PasswordInputScreen onVerificationSuccess={mockCallback} />
      );

      const passwordInput = getByPlaceholderText('请输入密码');
      const submitButton = getByText('确认');

      // 输入密码
      fireEvent.changeText(passwordInput, 'TestPassword');

      // 点击提交按钮
      fireEvent.press(submitButton);

      // 验证过程中，输入框应该被禁用
      await waitFor(() => {
        expect(passwordInput.props.editable).toBe(false);
      });

      // 完成验证
      resolveVerify!(true);

      await waitFor(() => {
        expect(mockCallback).toHaveBeenCalled();
      });
    });
  });

  /**
   * 属性测试 - 使用 fast-check 进行基于属性的测试
   * 
   * 【目的】验证 PasswordInputScreen 在大量随机输入下的通用属性
   * 【优势】比单元测试覆盖更广泛的输入空间
   */
  describe('Property-Based Tests', () => {
    /**
     * 属性 9: 错误提示正确性
     * 
     * **Feature: initial-password-authentication, Property 9: 错误提示正确性**
     * **Validates: Requirements 2.4**
     * 
     * 【属性描述】
     * 对于任何错误的密码输入，界面应该显示"密码错误无法使用"的错误提示。
     * 
     * 【为什么重要】
     * - 确保用户在输入错误密码时能够得到明确的反馈
     * - 验证错误提示的一致性和准确性
     * - 保证用户体验的友好性
     * 
     * 【测试策略】
     * 1. 生成随机的无效密码（不在有效密码列表中）
     * 2. 在 PasswordInputScreen 中输入这些密码并提交
     * 3. 验证界面显示"密码错误无法使用"的错误提示
     * 4. 验证不会触发验证成功回调
     */
    describe('属性 9: 错误提示正确性', () => {
      it('应该对所有无效密码显示错误提示', async () => {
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
              // Mock 验证服务返回 false（密码无效）
              (authService.verifyPassword as jest.Mock).mockResolvedValue(false);

              const mockCallback = jest.fn();
              const {getByText, getByPlaceholderText, unmount} = render(
                <PasswordInputScreen onVerificationSuccess={mockCallback} />
              );

              try {
                const passwordInput = getByPlaceholderText('请输入密码');
                const submitButton = getByText('确认');

                // 输入无效密码
                fireEvent.changeText(passwordInput, invalidPassword);

                // 点击提交按钮
                fireEvent.press(submitButton);

                // 等待验证完成
                await waitFor(() => {
                  expect(authService.verifyPassword).toHaveBeenCalledWith(invalidPassword);
                }, {timeout: 1000});

                // 应该显示错误提示
                await waitFor(() => {
                  expect(getByText('密码错误无法使用')).toBeTruthy();
                }, {timeout: 1000});

                // 不应该触发成功回调
                expect(mockCallback).not.toHaveBeenCalled();
              } finally {
                // 清理组件
                unmount();
              }
            }
          ),
          {
            // 运行 50 次迭代（减少以提高测试速度）
            numRuns: 50,
          }
        );
      }, 60000); // 增加超时时间到 60 秒

      it('应该对空密码和只包含空格的密码显示特定提示', async () => {
        await fc.assert(
          fc.asyncProperty(
            // 生成空字符串或只包含空格的字符串
            fc.oneof(
              fc.constant(''),
              fc.string({minLength: 1, maxLength: 10}).map(s => ' '.repeat(s.length))
            ),
            async (emptyOrWhitespacePassword) => {
              const mockCallback = jest.fn();
              const {getByText, getByPlaceholderText, getAllByText, unmount} = render(
                <PasswordInputScreen onVerificationSuccess={mockCallback} />
              );

              try {
                const passwordInput = getByPlaceholderText('请输入密码');
                const submitButton = getByText('确认');

                // 输入空密码或只包含空格的密码
                fireEvent.changeText(passwordInput, emptyOrWhitespacePassword);

                // 点击提交按钮
                fireEvent.press(submitButton);

                // 应该显示"请输入密码"提示（会出现两次：标题和错误提示）
                await waitFor(() => {
                  const elements = getAllByText('请输入密码');
                  expect(elements.length).toBe(2);
                }, {timeout: 1000});

                // 不应该调用验证服务
                expect(authService.verifyPassword).not.toHaveBeenCalled();

                // 不应该触发成功回调
                expect(mockCallback).not.toHaveBeenCalled();
              } finally {
                // 清理组件
                unmount();
              }
            }
          ),
          {
            // 运行 50 次迭代
            numRuns: 50,
          }
        );
      }, 60000);

      it('应该在输入新密码后清除错误提示', async () => {
        // 获取所有有效密码的哈希值集合
        const validHashes = new Set(authService.getValidPasswordHashes());

        await fc.assert(
          fc.asyncProperty(
            // 生成两个不同的无效密码
            fc.tuple(
              fc.string({
                minLength: 1,
                maxLength: 20,
                unit: fc.constantFrom(
                  ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('')
                ),
              }).filter((password) => {
                const hash = cryptoService.hashPassword(password);
                return !validHashes.has(hash);
              }),
              fc.string({
                minLength: 1,
                maxLength: 20,
                unit: fc.constantFrom(
                  ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('')
                ),
              })
            ),
            async ([invalidPassword, newPassword]) => {
              // Mock 验证服务返回 false（密码无效）
              (authService.verifyPassword as jest.Mock).mockResolvedValue(false);

              const mockCallback = jest.fn();
              const {getByText, getByPlaceholderText, queryByText, unmount} = render(
                <PasswordInputScreen onVerificationSuccess={mockCallback} />
              );

              try {
                const passwordInput = getByPlaceholderText('请输入密码');
                const submitButton = getByText('确认');

                // 输入第一个无效密码
                fireEvent.changeText(passwordInput, invalidPassword);
                fireEvent.press(submitButton);

                // 等待错误提示显示
                await waitFor(() => {
                  expect(getByText('密码错误无法使用')).toBeTruthy();
                }, {timeout: 1000});

                // 输入新密码
                fireEvent.changeText(passwordInput, newPassword);

                // 错误提示应该消失
                await waitFor(() => {
                  expect(queryByText('密码错误无法使用')).toBeNull();
                }, {timeout: 1000});
              } finally {
                // 清理组件
                unmount();
              }
            }
          ),
          {
            // 运行 50 次迭代
            numRuns: 50,
          }
        );
      }, 60000);

      it('应该在验证失败后清空密码输入框', async () => {
        // 获取所有有效密码的哈希值集合
        const validHashes = new Set(authService.getValidPasswordHashes());

        await fc.assert(
          fc.asyncProperty(
            // 生成随机的无效密码
            fc.string({
              minLength: 1,
              maxLength: 20,
              unit: fc.constantFrom(
                ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('')
              ),
            }).filter((password) => {
              const hash = cryptoService.hashPassword(password);
              return !validHashes.has(hash);
            }),
            async (invalidPassword) => {
              // Mock 验证服务返回 false（密码无效）
              (authService.verifyPassword as jest.Mock).mockResolvedValue(false);

              const mockCallback = jest.fn();
              const {getByText, getByPlaceholderText, unmount} = render(
                <PasswordInputScreen onVerificationSuccess={mockCallback} />
              );

              try {
                const passwordInput = getByPlaceholderText('请输入密码');
                const submitButton = getByText('确认');

                // 输入无效密码
                fireEvent.changeText(passwordInput, invalidPassword);

                // 点击提交按钮
                fireEvent.press(submitButton);

                // 等待验证完成
                await waitFor(() => {
                  expect(authService.verifyPassword).toHaveBeenCalled();
                }, {timeout: 1000});

                // 密码输入框应该被清空
                await waitFor(() => {
                  expect(passwordInput.props.value).toBe('');
                }, {timeout: 1000});
              } finally {
                // 清理组件
                unmount();
              }
            }
          ),
          {
            // 运行 50 次迭代
            numRuns: 50,
          }
        );
      }, 60000);
    });
  });
});
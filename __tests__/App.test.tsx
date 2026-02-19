/**
 * @format
 */

import 'react-native';
import React from 'react';
import App from '../App';
import {render, waitFor, fireEvent} from '@testing-library/react-native';
import * as fc from 'fast-check';
import {authService} from '../src/services/AuthService';

// Mock Alert
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

// Mock DatabaseService
jest.mock('../src/services/DatabaseService', () => ({
  DatabaseService: jest.fn().mockImplementation(() => ({
    initialize: jest.fn().mockResolvedValue(undefined),
    saveRecord: jest.fn().mockResolvedValue(1),
    getRecordById: jest.fn().mockResolvedValue(null),
    getAllRecords: jest.fn().mockResolvedValue([]),
    deleteRecord: jest.fn().mockResolvedValue(undefined),
    saveVerificationStatus: jest.fn().mockResolvedValue(undefined),
    getVerificationStatus: jest.fn().mockResolvedValue(null),
    deleteVerificationStatus: jest.fn().mockResolvedValue(undefined),
  })),
}));

// Mock AuthService
jest.mock('../src/services/AuthService', () => {
  const actualAuthService = jest.requireActual('../src/services/AuthService');
  return {
    authService: {
      verifyPassword: jest.fn(),
      getVerificationStatus: jest.fn(),
      setVerificationStatus: jest.fn(),
      clearVerificationStatus: jest.fn(),
      getValidPasswordHashes: actualAuthService.authService.getValidPasswordHashes.bind(actualAuthService.authService),
    },
  };
});

describe('App', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly and shows loading initially', async () => {
    (authService.getVerificationStatus as jest.Mock).mockResolvedValue(false);
    const {getByText} = render(<App />);

    // Should show loading text initially
    expect(getByText('初始化中...')).toBeTruthy();
  });

  it('shows mode select screen after initialization when verified', async () => {
    (authService.getVerificationStatus as jest.Mock).mockResolvedValue(true);
    const {getByText} = render(<App />);

    // Wait for initialization to complete and mode select screen to show
    await waitFor(
      () => {
        expect(getByText('五维能量水晶分析')).toBeTruthy();
        expect(getByText('选择您喜欢的交互方式')).toBeTruthy();
      },
      {timeout: 3000},
    );
  });

  /**
   * Property-Based Test: 属性 6 - 应用路由状态机
   * 
   * **Validates: Requirements 2.1, 3.3, 3.4, 4.2, 4.3, 5.3**
   * 
   * **Feature: initial-password-authentication, Property 6: 应用路由状态机**
   * 
   * 【属性描述】
   * 对于任何应用状态:
   * - 当验证状态为 true 时，应用应该显示 ModeSelectScreen
   * - 当验证状态为 false 或不存在时，应用应该显示 PasswordInputScreen
   * - 当用户在 PasswordInputScreen 验证成功后，应该跳转到 ModeSelectScreen
   * - 当用户在 ModeSelectScreen 点击重新验证后，应该跳转到 PasswordInputScreen
   */
  describe('Property 6: Application Routing State Machine', () => {
    it('should display PasswordInputScreen when verification status is false', async () => {
      await fc.assert(
        fc.asyncProperty(fc.constant(false), async (verificationStatus) => {
          // Setup: Mock verification status as false
          (authService.getVerificationStatus as jest.Mock).mockResolvedValue(verificationStatus);

          // Render the app
          const {getByText, queryByText} = render(<App />);

          // Wait for initialization
          await waitFor(
            () => {
              // Should show password input screen
              expect(getByText('请输入密码')).toBeTruthy();
              // Should NOT show mode select screen
              expect(queryByText('五维能量水晶分析')).toBeNull();
            },
            {timeout: 3000},
          );
        }),
        {numRuns: 10}
      );
    });

    it('should display ModeSelectScreen when verification status is true', async () => {
      await fc.assert(
        fc.asyncProperty(fc.constant(true), async (verificationStatus) => {
          // Setup: Mock verification status as true
          (authService.getVerificationStatus as jest.Mock).mockResolvedValue(verificationStatus);

          // Render the app
          const {getByText, queryByText} = render(<App />);

          // Wait for initialization
          await waitFor(
            () => {
              // Should show mode select screen
              expect(getByText('五维能量水晶分析')).toBeTruthy();
              expect(getByText('选择您喜欢的交互方式')).toBeTruthy();
              // Should NOT show password input screen
              expect(queryByText('请输入密码')).toBeNull();
            },
            {timeout: 3000},
          );
        }),
        {numRuns: 10}
      );
    });

    it('should transition from PasswordInputScreen to ModeSelectScreen on successful verification', async () => {
      // Get a valid password from the AuthService
      const validPasswordHashes = authService.getValidPasswordHashes();
      const validPassword = 'B60VUHV0uTUG'; // This is one of the valid passwords

      // Setup: Start with unverified status
      (authService.getVerificationStatus as jest.Mock).mockResolvedValue(false);
      (authService.verifyPassword as jest.Mock).mockResolvedValue(true);
      (authService.setVerificationStatus as jest.Mock).mockResolvedValue(undefined);

      // Render the app
      const {getByText, getByPlaceholderText, queryByText} = render(<App />);

      // Wait for password input screen to appear
      await waitFor(
        () => {
          expect(getByText('请输入密码')).toBeTruthy();
        },
        {timeout: 3000},
      );

      // Enter password and submit
      const passwordInput = getByPlaceholderText('请输入密码');
      fireEvent.changeText(passwordInput, validPassword);

      const submitButton = getByText('确认');
      fireEvent.press(submitButton);

      // Wait for transition to mode select screen
      await waitFor(
        () => {
          expect(getByText('五维能量水晶分析')).toBeTruthy();
          expect(queryByText('请输入密码')).toBeNull();
        },
        {timeout: 3000},
      );
    });

    it('should transition from ModeSelectScreen to PasswordInputScreen on re-verify', async () => {
      // Setup: Start with verified status
      (authService.getVerificationStatus as jest.Mock).mockResolvedValue(true);
      (authService.clearVerificationStatus as jest.Mock).mockResolvedValue(undefined);

      // Render the app
      const {getByText, queryByText} = render(<App />);

      // Wait for mode select screen to appear
      await waitFor(
        () => {
          expect(getByText('五维能量水晶分析')).toBeTruthy();
        },
        {timeout: 3000},
      );

      // Click re-verify button
      const reVerifyButton = getByText('🔒 重新验证');
      fireEvent.press(reVerifyButton);

      // Wait for transition to password input screen
      await waitFor(
        () => {
          expect(getByText('请输入密码')).toBeTruthy();
          expect(queryByText('五维能量水晶分析')).toBeNull();
        },
        {timeout: 3000},
      );

      // Verify that clearVerificationStatus was called
      expect(authService.clearVerificationStatus).toHaveBeenCalled();
    });

    it('should maintain state machine invariants across random verification states', async () => {
      await fc.assert(
        fc.asyncProperty(fc.boolean(), async (initialVerificationStatus) => {
          // Setup: Mock initial verification status
          (authService.getVerificationStatus as jest.Mock).mockResolvedValue(initialVerificationStatus);

          // Render the app
          const {getByText, queryByText, unmount} = render(<App />);

          try {
            // Wait for initialization
            await waitFor(
              () => {
                if (initialVerificationStatus) {
                  // If verified, should show mode select screen
                  expect(getByText('五维能量水晶分析')).toBeTruthy();
                  expect(queryByText('请输入密码')).toBeNull();
                } else {
                  // If not verified, should show password input screen
                  expect(getByText('请输入密码')).toBeTruthy();
                  expect(queryByText('五维能量水晶分析')).toBeNull();
                }
              },
              {timeout: 3000},
            );
          } finally {
            // Clean up after each render
            unmount();
          }
        }),
        {numRuns: 20} // Reduced from 100 to 20 for performance
      );
    });
  });

  /**
   * Unit Tests: App Routing Logic
   * 
   * Tests specific scenarios for the App routing state machine
   */
  describe('Unit Tests: App Routing Logic', () => {
    it('should display PasswordInputScreen when not verified', async () => {
      // Setup: Mock verification status as false
      (authService.getVerificationStatus as jest.Mock).mockResolvedValue(false);

      // Render the app
      const {getByText, queryByText} = render(<App />);

      // Wait for initialization
      await waitFor(
        () => {
          // Should show password input screen
          expect(getByText('请输入密码')).toBeTruthy();
          expect(getByText('输入有效密码以使用应用')).toBeTruthy();
          // Should NOT show mode select screen
          expect(queryByText('五维能量水晶分析')).toBeNull();
        },
        {timeout: 3000},
      );
    });

    it('should display ModeSelectScreen when verified', async () => {
      // Setup: Mock verification status as true
      (authService.getVerificationStatus as jest.Mock).mockResolvedValue(true);

      // Render the app
      const {getByText, queryByText} = render(<App />);

      // Wait for initialization
      await waitFor(
        () => {
          // Should show mode select screen
          expect(getByText('五维能量水晶分析')).toBeTruthy();
          expect(getByText('选择您喜欢的交互方式')).toBeTruthy();
          // Should NOT show password input screen
          expect(queryByText('请输入密码')).toBeNull();
        },
        {timeout: 3000},
      );
    });

    it('should transition to ModeSelectScreen after successful verification', async () => {
      // Setup: Start with unverified status
      (authService.getVerificationStatus as jest.Mock).mockResolvedValue(false);
      (authService.verifyPassword as jest.Mock).mockResolvedValue(true);
      (authService.setVerificationStatus as jest.Mock).mockResolvedValue(undefined);

      // Render the app
      const {getByText, getByPlaceholderText, queryByText} = render(<App />);

      // Wait for password input screen to appear
      await waitFor(
        () => {
          expect(getByText('请输入密码')).toBeTruthy();
        },
        {timeout: 3000},
      );

      // Enter password and submit
      const passwordInput = getByPlaceholderText('请输入密码');
      fireEvent.changeText(passwordInput, 'validPassword123');

      const submitButton = getByText('确认');
      fireEvent.press(submitButton);

      // Wait for transition to mode select screen
      await waitFor(
        () => {
          expect(getByText('五维能量水晶分析')).toBeTruthy();
          expect(getByText('选择您喜欢的交互方式')).toBeTruthy();
          expect(queryByText('请输入密码')).toBeNull();
        },
        {timeout: 3000},
      );

      // Verify that setVerificationStatus was called
      expect(authService.setVerificationStatus).toHaveBeenCalledWith(true);
    });

    it('should transition to PasswordInputScreen after re-verify', async () => {
      // Setup: Start with verified status
      (authService.getVerificationStatus as jest.Mock).mockResolvedValue(true);
      (authService.clearVerificationStatus as jest.Mock).mockResolvedValue(undefined);

      // Render the app
      const {getByText, queryByText} = render(<App />);

      // Wait for mode select screen to appear
      await waitFor(
        () => {
          expect(getByText('五维能量水晶分析')).toBeTruthy();
        },
        {timeout: 3000},
      );

      // Click re-verify button
      const reVerifyButton = getByText('🔒 重新验证');
      fireEvent.press(reVerifyButton);

      // Wait for transition to password input screen
      await waitFor(
        () => {
          expect(getByText('请输入密码')).toBeTruthy();
          expect(getByText('输入有效密码以使用应用')).toBeTruthy();
          expect(queryByText('五维能量水晶分析')).toBeNull();
        },
        {timeout: 3000},
      );

      // Verify that clearVerificationStatus was called
      expect(authService.clearVerificationStatus).toHaveBeenCalled();
    });

    it('should show re-verify button on ModeSelectScreen', async () => {
      // Setup: Start with verified status
      (authService.getVerificationStatus as jest.Mock).mockResolvedValue(true);

      // Render the app
      const {getByText} = render(<App />);

      // Wait for mode select screen to appear
      await waitFor(
        () => {
          expect(getByText('五维能量水晶分析')).toBeTruthy();
          // Should show re-verify button
          expect(getByText('🔒 重新验证')).toBeTruthy();
        },
        {timeout: 3000},
      );
    });

    it('should not show re-verify button on PasswordInputScreen', async () => {
      // Setup: Start with unverified status
      (authService.getVerificationStatus as jest.Mock).mockResolvedValue(false);

      // Render the app
      const {getByText, queryByText} = render(<App />);

      // Wait for password input screen to appear
      await waitFor(
        () => {
          expect(getByText('请输入密码')).toBeTruthy();
          // Should NOT show re-verify button
          expect(queryByText('🔒 重新验证')).toBeNull();
        },
        {timeout: 3000},
      );
    });
  });
});

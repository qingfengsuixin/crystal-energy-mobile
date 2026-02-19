/**
 * ModeSelectScreen 单元测试
 * 
 * 【测试目标】验证模式选择界面的重新验证功能
 * 【测试内容】
 * 1. 重新验证按钮存在性
 * 2. 按钮点击触发回调
 * 3. 可选的 onReVerify 回调
 */

import React from 'react';
import {render, fireEvent} from '@testing-library/react-native';
import {ModeSelectScreen} from '../src/screens/ModeSelectScreen';

describe('ModeSelectScreen', () => {
  describe('基本渲染', () => {
    it('应该渲染标题和副标题', () => {
      const mockSelectForm = jest.fn();
      const mockSelectChat = jest.fn();

      const {getByText} = render(
        <ModeSelectScreen
          onSelectForm={mockSelectForm}
          onSelectChat={mockSelectChat}
        />
      );

      expect(getByText('五维能量水晶分析')).toBeTruthy();
      expect(getByText('选择您喜欢的交互方式')).toBeTruthy();
    });

    it('应该渲染表单模式按钮', () => {
      const mockSelectForm = jest.fn();
      const mockSelectChat = jest.fn();

      const {getByText} = render(
        <ModeSelectScreen
          onSelectForm={mockSelectForm}
          onSelectChat={mockSelectChat}
        />
      );

      expect(getByText('表单输入')).toBeTruthy();
      expect(getByText('📝')).toBeTruthy();
    });

    it('应该渲染聊天模式按钮', () => {
      const mockSelectForm = jest.fn();
      const mockSelectChat = jest.fn();

      const {getByText} = render(
        <ModeSelectScreen
          onSelectForm={mockSelectForm}
          onSelectChat={mockSelectChat}
        />
      );

      expect(getByText('聊天对话')).toBeTruthy();
      expect(getByText('💬')).toBeTruthy();
    });

    it('应该在点击表单按钮时触发回调', () => {
      const mockSelectForm = jest.fn();
      const mockSelectChat = jest.fn();

      const {getByText} = render(
        <ModeSelectScreen
          onSelectForm={mockSelectForm}
          onSelectChat={mockSelectChat}
        />
      );

      const formButton = getByText('表单输入');
      fireEvent.press(formButton);

      expect(mockSelectForm).toHaveBeenCalledTimes(1);
      expect(mockSelectChat).not.toHaveBeenCalled();
    });

    it('应该在点击聊天按钮时触发回调', () => {
      const mockSelectForm = jest.fn();
      const mockSelectChat = jest.fn();

      const {getByText} = render(
        <ModeSelectScreen
          onSelectForm={mockSelectForm}
          onSelectChat={mockSelectChat}
        />
      );

      const chatButton = getByText('聊天对话');
      fireEvent.press(chatButton);

      expect(mockSelectChat).toHaveBeenCalledTimes(1);
      expect(mockSelectForm).not.toHaveBeenCalled();
    });
  });

  describe('重新验证功能', () => {
    /**
     * 测试重新验证按钮的存在性
     * 
     * 【需求】5.1 - 模式选择页面应该显示"重新验证"按钮
     * 
     * 【验证内容】
     * - 当提供 onReVerify 回调时，应该显示重新验证按钮
     * - 按钮应该包含正确的文本和图标
     */
    it('应该在提供 onReVerify 回调时显示重新验证按钮', () => {
      const mockSelectForm = jest.fn();
      const mockSelectChat = jest.fn();
      const mockReVerify = jest.fn();

      const {getByText} = render(
        <ModeSelectScreen
          onSelectForm={mockSelectForm}
          onSelectChat={mockSelectChat}
          onReVerify={mockReVerify}
        />
      );

      // 验证重新验证按钮存在
      expect(getByText('🔒 重新验证')).toBeTruthy();
    });

    /**
     * 测试重新验证按钮的可选性
     * 
     * 【验证内容】
     * - 当不提供 onReVerify 回调时，不应该显示重新验证按钮
     * - 这确保了向后兼容性
     */
    it('应该在不提供 onReVerify 回调时不显示重新验证按钮', () => {
      const mockSelectForm = jest.fn();
      const mockSelectChat = jest.fn();

      const {queryByText} = render(
        <ModeSelectScreen
          onSelectForm={mockSelectForm}
          onSelectChat={mockSelectChat}
        />
      );

      // 验证重新验证按钮不存在
      expect(queryByText('🔒 重新验证')).toBeNull();
    });

    /**
     * 测试重新验证按钮点击触发回调
     * 
     * 【需求】5.1, 5.2 - 用户点击"重新验证"按钮时应该触发回调
     * 
     * 【验证内容】
     * - 点击重新验证按钮应该调用 onReVerify 回调
     * - 不应该影响其他按钮的功能
     */
    it('应该在点击重新验证按钮时触发回调', () => {
      const mockSelectForm = jest.fn();
      const mockSelectChat = jest.fn();
      const mockReVerify = jest.fn();

      const {getByText} = render(
        <ModeSelectScreen
          onSelectForm={mockSelectForm}
          onSelectChat={mockSelectChat}
          onReVerify={mockReVerify}
        />
      );

      const reVerifyButton = getByText('🔒 重新验证');
      fireEvent.press(reVerifyButton);

      // 验证 onReVerify 回调被调用
      expect(mockReVerify).toHaveBeenCalledTimes(1);

      // 验证其他回调没有被调用
      expect(mockSelectForm).not.toHaveBeenCalled();
      expect(mockSelectChat).not.toHaveBeenCalled();
    });

    /**
     * 测试重新验证按钮可以多次点击
     * 
     * 【验证内容】
     * - 重新验证按钮应该可以被多次点击
     * - 每次点击都应该触发回调
     */
    it('应该允许多次点击重新验证按钮', () => {
      const mockSelectForm = jest.fn();
      const mockSelectChat = jest.fn();
      const mockReVerify = jest.fn();

      const {getByText} = render(
        <ModeSelectScreen
          onSelectForm={mockSelectForm}
          onSelectChat={mockSelectChat}
          onReVerify={mockReVerify}
        />
      );

      const reVerifyButton = getByText('🔒 重新验证');

      // 点击三次
      fireEvent.press(reVerifyButton);
      fireEvent.press(reVerifyButton);
      fireEvent.press(reVerifyButton);

      // 验证回调被调用三次
      expect(mockReVerify).toHaveBeenCalledTimes(3);
    });

    /**
     * 测试重新验证按钮不影响其他按钮
     * 
     * 【验证内容】
     * - 添加重新验证按钮后，表单和聊天按钮应该仍然正常工作
     * - 确保功能的独立性
     */
    it('应该在添加重新验证按钮后保持其他按钮功能正常', () => {
      const mockSelectForm = jest.fn();
      const mockSelectChat = jest.fn();
      const mockReVerify = jest.fn();

      const {getByText} = render(
        <ModeSelectScreen
          onSelectForm={mockSelectForm}
          onSelectChat={mockSelectChat}
          onReVerify={mockReVerify}
        />
      );

      // 点击表单按钮
      const formButton = getByText('表单输入');
      fireEvent.press(formButton);
      expect(mockSelectForm).toHaveBeenCalledTimes(1);

      // 点击聊天按钮
      const chatButton = getByText('聊天对话');
      fireEvent.press(chatButton);
      expect(mockSelectChat).toHaveBeenCalledTimes(1);

      // 点击重新验证按钮
      const reVerifyButton = getByText('🔒 重新验证');
      fireEvent.press(reVerifyButton);
      expect(mockReVerify).toHaveBeenCalledTimes(1);

      // 验证所有回调都被正确调用
      expect(mockSelectForm).toHaveBeenCalledTimes(1);
      expect(mockSelectChat).toHaveBeenCalledTimes(1);
      expect(mockReVerify).toHaveBeenCalledTimes(1);
    });
  });

  describe('界面布局', () => {
    it('应该按正确的顺序渲染所有元素', () => {
      const mockSelectForm = jest.fn();
      const mockSelectChat = jest.fn();
      const mockReVerify = jest.fn();

      const {getByText} = render(
        <ModeSelectScreen
          onSelectForm={mockSelectForm}
          onSelectChat={mockSelectChat}
          onReVerify={mockReVerify}
        />
      );

      // 验证所有元素都存在
      expect(getByText('五维能量水晶分析')).toBeTruthy();
      expect(getByText('选择您喜欢的交互方式')).toBeTruthy();
      expect(getByText('表单输入')).toBeTruthy();
      expect(getByText('聊天对话')).toBeTruthy();
      expect(getByText('🔒 重新验证')).toBeTruthy();
    });

    it('应该在没有 onReVerify 时只渲染模式选择按钮', () => {
      const mockSelectForm = jest.fn();
      const mockSelectChat = jest.fn();

      const {getByText, queryByText} = render(
        <ModeSelectScreen
          onSelectForm={mockSelectForm}
          onSelectChat={mockSelectChat}
        />
      );

      // 验证模式选择按钮存在
      expect(getByText('五维能量水晶分析')).toBeTruthy();
      expect(getByText('表单输入')).toBeTruthy();
      expect(getByText('聊天对话')).toBeTruthy();

      // 验证重新验证按钮不存在
      expect(queryByText('🔒 重新验证')).toBeNull();
    });
  });

  describe('按钮交互', () => {
    it('应该支持快速连续点击不同的按钮', () => {
      const mockSelectForm = jest.fn();
      const mockSelectChat = jest.fn();
      const mockReVerify = jest.fn();

      const {getByText} = render(
        <ModeSelectScreen
          onSelectForm={mockSelectForm}
          onSelectChat={mockSelectChat}
          onReVerify={mockReVerify}
        />
      );

      const formButton = getByText('表单输入');
      const chatButton = getByText('聊天对话');
      const reVerifyButton = getByText('🔒 重新验证');

      // 快速连续点击不同的按钮
      fireEvent.press(formButton);
      fireEvent.press(chatButton);
      fireEvent.press(reVerifyButton);
      fireEvent.press(formButton);

      // 验证所有回调都被正确调用
      expect(mockSelectForm).toHaveBeenCalledTimes(2);
      expect(mockSelectChat).toHaveBeenCalledTimes(1);
      expect(mockReVerify).toHaveBeenCalledTimes(1);
    });
  });
});

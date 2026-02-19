# 实现计划: 初始密码认证

## 概述

本实现计划将初始密码认证功能分解为离散的编码步骤。每个任务都建立在前面的步骤之上,通过代码早期验证核心功能。任务专注于编写、修改或测试代码。

## 任务

- [x] 1. 添加依赖并创建类型定义
  - 在 package.json 中添加 crypto-js 依赖
  - 运行 `npm install crypto-js @types/crypto-js`
  - 在 src/types/index.ts 中添加认证相关类型定义(AuthStatus, AuthStatusRecord)
  - _需求: 6.1, 6.2_

- [x] 2. 实现 CryptoService 加密服务
  - [x] 2.1 创建 src/services/CryptoService.ts 文件
    - 实现 hashPassword 方法(使用 SHA-256)
    - 实现 encryptVerificationStatus 方法(使用 AES)
    - 实现 decryptVerificationStatus 方法(使用 AES)
    - 实现 verifyPassword 方法
    - _需求: 1.5, 6.1, 6.2, 6.3_
  
  - [x] 2.2 编写 CryptoService 的属性测试
    - **属性 3: 密码哈希一致性**
    - **验证: 需求 1.5, 6.1**
  
  - [x] 2.3 编写 CryptoService 的属性测试
    - **属性 5: 验证状态加密往返**
    - **验证: 需求 3.2, 4.4, 6.2, 6.5**
  
  - [x] 2.4 编写 CryptoService 的单元测试
    - 测试空字符串处理
    - 测试特殊字符处理
    - _需求: 6.1, 6.2_

- [x] 3. 创建密码生成工具
  - [x] 3.1 创建 scripts/generatePasswords.ts 文件
    - 实现 generatePasswords 函数(生成 100 个 12 位随机密码)
    - 实现 generatePasswordHashes 函数(生成哈希数组)
    - 实现 generatePasswordDocument 函数(生成 Markdown 文档)
    - 执行脚本生成 passwords.md 到项目根目录
    - _需求: 1.1, 1.3, 1.4_
  
  - [x] 3.2 编写密码生成器的属性测试
    - **属性 1: 密码生成规范**
    - **验证: 需求 1.1**
  
  - [x] 3.3 编写密码生成器的属性测试
    - **属性 2: 密码唯一性**
    - **验证: 需求 1.1**
  
  - [x] 3.4 编写密码生成器的属性测试
    - **属性 8: 密码文档完整性**
    - **验证: 需求 1.3, 1.4**

- [x] 4. 扩展 DatabaseService 支持认证状态
  - [x] 4.1 修改 src/services/DatabaseService.ts
    - 在 initialize 方法中添加 createAuthTable 调用
    - 实现 createAuthTable 方法(创建 auth_status 表)
    - 实现 saveVerificationStatus 方法
    - 实现 getVerificationStatus 方法
    - 实现 deleteVerificationStatus 方法
    - _需求: 3.2, 4.1, 5.2_
  
  - [x] 4.2 编写 DatabaseService 认证功能的单元测试
    - 测试表创建
    - 测试状态保存和读取
    - 测试状态删除
    - _需求: 3.2, 4.1, 5.2_


- [x] 5. 实现 AuthService 认证服务
  - [x] 5.1 创建 src/services/AuthService.ts 文件
    - 从生成的密码文档中提取哈希值,定义 VALID_PASSWORD_HASHES 常量数组
    - 实现 verifyPassword 方法(遍历哈希数组验证)
    - 实现 getVerificationStatus 方法(从数据库读取并解密)
    - 实现 setVerificationStatus 方法(加密后存储到数据库)
    - 实现 clearVerificationStatus 方法(删除数据库记录)
    - 导出单例实例 authService
    - _需求: 1.2, 3.1, 3.2, 4.1, 5.2_
  
  - [x] 5.2 编写 AuthService 的属性测试
    - **属性 4: 密码验证正确性**
    - **验证: 需求 3.1, 6.3**
  
  - [x] 5.3 编写 AuthService 的属性测试
    - **属性 7: 验证状态持久化**
    - **验证: 需求 3.2, 4.1**
  
  - [x] 5.4 编写 AuthService 的属性测试
    - **属性 10: 验证状态清除**
    - **验证: 需求 5.2**
  
  - [x] 5.5 编写 AuthService 的单元测试
    - 测试有效密码验证成功
    - 测试无效密码验证失败
    - 测试验证状态的保存和读取
    - _需求: 3.1, 3.2, 4.1_

- [x] 6. 检查点 - 确保所有测试通过
  - 确保所有测试通过,如有问题请询问用户。

- [x] 7. 创建 PasswordInputScreen 密码输入界面
  - [x] 7.1 创建 src/screens/PasswordInputScreen.tsx 文件
    - 实现组件状态管理(password, showPassword, errorMessage, isVerifying)
    - 实现 UI 布局(标题、密码输入框、显示/隐藏按钮、提交按钮、错误提示)
    - 实现密码可见性切换功能
    - 实现提交处理逻辑(调用 authService.verifyPassword)
    - 实现验证成功后的回调触发
    - 实现验证失败后的错误提示显示
    - 实现空密码输入的验证
    - 使用与现有应用一致的样式
    - _需求: 2.1, 2.3, 2.4, 3.1, 3.3, 3.4_
  
  - [x] 7.2 编写 PasswordInputScreen 的单元测试
    - 测试组件渲染
    - 测试密码可见性切换
    - 测试提交按钮点击
    - 测试空密码提示
    - _需求: 2.3, 2.4_
  
  - [x] 7.3 编写 PasswordInputScreen 的属性测试
    - **属性 9: 错误提示正确性**
    - **验证: 需求 2.4**

- [x] 8. 修改 ModeSelectScreen 添加重新验证功能
  - [x] 8.1 修改 src/screens/ModeSelectScreen.tsx
    - 在 Props 接口中添加 onReVerify 回调
    - 在 UI 中添加"重新验证"按钮(位于页面底部)
    - 实现按钮点击处理(调用 onReVerify)
    - 使用与现有按钮一致的样式
    - _需求: 5.1, 5.2, 5.3_
  
  - [x] 8.2 编写 ModeSelectScreen 修改的单元测试
    - 测试重新验证按钮存在
    - 测试按钮点击触发回调
    - _需求: 5.1_

- [x] 9. 修改 App.tsx 集成认证流程
  - [x] 9.1 修改 App.tsx 文件
    - 添加新的 Screen 类型: 'passwordInput'
    - 在 useEffect 中添加验证状态检查逻辑(调用 authService.getVerificationStatus)
    - 根据验证状态设置初始屏幕(已验证显示 modeSelect,未验证显示 passwordInput)
    - 实现 handleVerificationSuccess 回调(验证成功后跳转到 modeSelect)
    - 实现 handleReVerify 回调(清除验证状态并跳转到 passwordInput)
    - 在 ModeSelectScreen 中传递 onReVerify 回调
    - 添加 PasswordInputScreen 的渲染逻辑
    - _需求: 2.1, 3.3, 4.1, 4.2, 4.3, 5.3_
  
  - [x] 9.2 编写 App 路由逻辑的属性测试
    - **属性 6: 应用路由状态机**
    - **验证: 需求 2.1, 3.3, 3.4, 4.2, 4.3, 5.3**
  
  - [x] 9.3 编写 App 路由逻辑的单元测试
    - 测试未验证时显示密码输入页面
    - 测试已验证时显示模式选择页面
    - 测试验证成功后的页面跳转
    - 测试重新验证后的页面跳转
    - _需求: 2.1, 4.2, 4.3, 5.3_

- [x] 10. 更新 src/screens/index.ts 导出
  - 在 index.ts 中添加 PasswordInputScreen 的导出
  - _需求: 2.1_

- [x] 11. 检查点 - 确保所有测试通过
  - 确保所有测试通过,如有问题请询问用户。

- [x] 12. 编写端到端集成测试
  - [x] 12.1 创建 __tests__/PasswordAuthentication.integration.test.tsx
    - 测试完整验证流程(未验证 → 输入密码 → 验证成功 → 模式选择)
    - 测试重新验证流程(已验证 → 重新验证 → 密码输入 → 验证成功)
    - 测试错误处理流程(输入错误密码 → 显示错误 → 保持在密码输入页面)
    - 测试应用重启后的状态持久化
    - _需求: 2.1, 3.1, 3.3, 4.2, 5.1, 5.3_

- [x] 13. 更新 .gitignore 文件
  - 添加 passwords.md 到 .gitignore(防止密码文档被提交到版本控制)
  - _需求: 6.4_

- [x] 14. 最终检查点 - 确保所有功能正常
  - 确保所有测试通过,如有问题请询问用户。

## 注意事项

- 每个任务都引用了具体的需求以便追溯
- 检查点确保增量验证
- 属性测试验证通用正确性属性
- 单元测试验证特定示例和边缘情况

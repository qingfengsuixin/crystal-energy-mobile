# 设计文档

## 概述

本文档描述初始密码认证功能的技术设计。该功能为 React Native 应用添加首次启动时的密码验证机制,包括密码生成、加密存储、验证流程和状态管理。

### 设计目标

1. 提供安全的密码验证机制,防止未授权访问
2. 使用加密算法保护密码和验证状态
3. 提供友好的用户界面,与现有应用风格一致
4. 支持验证状态持久化,避免重复输入密码
5. 允许用户主动重新验证

### 技术栈

- **前端框架**: React Native 0.76.0 + TypeScript
- **数据库**: SQLite (react-native-sqlite-storage)
- **加密库**: crypto-js (需要添加依赖)
- **状态管理**: React Hooks (useState, useEffect)

## 架构

### 系统架构图

```mermaid
graph TB
    A[App.tsx] --> B[PasswordInputScreen]
    A --> C[ModeSelectScreen]
    B --> D[AuthService]
    C --> D
    D --> E[CryptoService]
    D --> F[DatabaseService]
    F --> G[SQLite Database]
    H[PasswordGenerator] --> I[passwords.md]
    H --> J[预生成密码哈希数组]
```

### 组件层次

1. **应用层** (App.tsx)
   - 管理应用路由状态
   - 在启动时检查验证状态
   - 决定显示哪个页面

2. **界面层**
   - PasswordInputScreen: 密码输入界面
   - ModeSelectScreen: 模式选择界面(添加重新验证按钮)

3. **服务层**
   - AuthService: 认证服务,处理密码验证和状态管理
   - CryptoService: 加密服务,提供加密/解密功能
   - DatabaseService: 数据库服务(扩展现有服务)

4. **工具层**
   - PasswordGenerator: 密码生成工具(开发时使用)


## 组件和接口

### 1. CryptoService (加密服务)

负责所有加密和解密操作。

```typescript
interface CryptoService {
  // 使用 SHA-256 对密码进行单向哈希
  hashPassword(password: string): string;
  
  // 使用 AES 加密验证状态
  encryptVerificationStatus(status: boolean): string;
  
  // 使用 AES 解密验证状态
  decryptVerificationStatus(encrypted: string): boolean;
  
  // 验证密码是否匹配(将输入哈希后与存储的哈希比对)
  verifyPassword(input: string, storedHash: string): boolean;
}
```

**实现细节**:
- 使用 crypto-js 库的 SHA256 算法进行密码哈希
- 使用 crypto-js 库的 AES 算法加密验证状态
- AES 加密密钥硬编码在代码中(可以使用设备唯一标识符增强安全性)

### 2. AuthService (认证服务)

管理认证流程和验证状态。

```typescript
interface AuthService {
  // 预生成的密码哈希数组(100个)
  readonly VALID_PASSWORD_HASHES: string[];
  
  // 验证用户输入的密码
  verifyPassword(password: string): Promise<boolean>;
  
  // 获取当前验证状态
  getVerificationStatus(): Promise<boolean>;
  
  // 设置验证状态(验证成功后调用)
  setVerificationStatus(verified: boolean): Promise<void>;
  
  // 清除验证状态(重新验证时调用)
  clearVerificationStatus(): Promise<void>;
}
```

**实现细节**:
- VALID_PASSWORD_HASHES 包含 100 个预生成密码的 SHA-256 哈希值
- 验证时遍历哈希数组,检查是否有匹配项
- 验证状态存储在 SQLite 数据库的新表中

### 3. DatabaseService 扩展

扩展现有的 DatabaseService,添加验证状态管理。

```typescript
// 在现有 DatabaseService 类中添加以下方法
class DatabaseService {
  // ... 现有方法 ...
  
  // 初始化时创建 auth_status 表
  private async createAuthTable(): Promise<void>;
  
  // 保存验证状态(加密后存储)
  async saveVerificationStatus(encrypted: string): Promise<void>;
  
  // 读取验证状态(返回加密字符串)
  async getVerificationStatus(): Promise<string | null>;
  
  // 删除验证状态
  async deleteVerificationStatus(): Promise<void>;
}
```

**数据库表结构**:
```sql
CREATE TABLE IF NOT EXISTS auth_status (
  id INTEGER PRIMARY KEY CHECK (id = 1),  -- 只允许一条记录
  encrypted_status TEXT NOT NULL,          -- 加密的验证状态
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### 4. PasswordInputScreen (密码输入界面)

新增的密码输入界面组件。

```typescript
interface PasswordInputScreenProps {
  onVerificationSuccess: () => void;  // 验证成功回调
}

interface PasswordInputScreenState {
  password: string;           // 用户输入的密码
  showPassword: boolean;      // 是否显示密码
  errorMessage: string;       // 错误提示信息
  isVerifying: boolean;       // 是否正在验证
}
```

**UI 元素**:
- 标题: "请输入密码"
- 密码输入框(TextInput)
- 显示/隐藏密码切换按钮(眼睛图标)
- 提交按钮
- 错误提示文本(红色)

**交互流程**:
1. 用户输入密码
2. 点击提交按钮
3. 调用 AuthService.verifyPassword()
4. 如果验证成功:
   - 调用 AuthService.setVerificationStatus(true)
   - 触发 onVerificationSuccess 回调
5. 如果验证失败:
   - 显示错误提示 "密码错误无法使用"
   - 清空输入框


### 5. ModeSelectScreen 修改

在现有的模式选择界面添加"重新验证"按钮。

**新增 UI 元素**:
- "重新验证"按钮(位于页面底部或设置区域)

**新增 Props**:
```typescript
interface ModeSelectScreenProps {
  onSelectForm: () => void;
  onSelectChat: () => void;
  onReVerify: () => void;  // 新增: 重新验证回调
}
```

**交互流程**:
1. 用户点击"重新验证"按钮
2. 调用 AuthService.clearVerificationStatus()
3. 触发 onReVerify 回调
4. App.tsx 导航到 PasswordInputScreen

### 6. PasswordGenerator (密码生成工具)

开发时使用的工具,生成密码和文档。

```typescript
interface PasswordGenerator {
  // 生成指定数量的随机密码
  generatePasswords(count: number, length: number): string[];
  
  // 生成密码文档(Markdown格式)
  generatePasswordDocument(passwords: string[]): string;
  
  // 生成密码哈希数组(用于代码)
  generatePasswordHashes(passwords: string[]): string[];
}
```

**密码生成规则**:
- 长度: 12 位
- 字符集: 大小写字母 + 数字 (a-z, A-Z, 0-9)
- 数量: 100 个
- 确保唯一性(无重复)

**输出文件格式** (passwords.md):
```markdown
# 初始密码列表

本文档包含 100 个预生成的密码及其加密哈希值。

## 密码列表

| 序号 | 原文密码 | SHA-256 哈希值 |
|------|----------|----------------|
| 1    | aB3dE5fG7hJ9 | 5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8 |
| 2    | kL2mN4pQ6rS8 | ... |
...
```

## 数据模型

### 验证状态数据流

```mermaid
sequenceDiagram
    participant User
    participant UI as PasswordInputScreen
    participant Auth as AuthService
    participant Crypto as CryptoService
    participant DB as DatabaseService
    
    User->>UI: 输入密码并提交
    UI->>Auth: verifyPassword(input)
    Auth->>Crypto: hashPassword(input)
    Crypto-->>Auth: hashedInput
    Auth->>Auth: 检查 VALID_PASSWORD_HASHES
    alt 密码正确
        Auth->>Crypto: encryptVerificationStatus(true)
        Crypto-->>Auth: encryptedStatus
        Auth->>DB: saveVerificationStatus(encryptedStatus)
        Auth-->>UI: true
        UI->>User: 跳转到模式选择页面
    else 密码错误
        Auth-->>UI: false
        UI->>User: 显示错误提示
    end
```

### 应用启动数据流

```mermaid
sequenceDiagram
    participant App as App.tsx
    participant Auth as AuthService
    participant Crypto as CryptoService
    participant DB as DatabaseService
    
    App->>Auth: getVerificationStatus()
    Auth->>DB: getVerificationStatus()
    DB-->>Auth: encryptedStatus | null
    alt 状态存在
        Auth->>Crypto: decryptVerificationStatus(encryptedStatus)
        Crypto-->>Auth: verified (boolean)
        Auth-->>App: verified
        alt verified = true
            App->>App: 显示 ModeSelectScreen
        else verified = false
            App->>App: 显示 PasswordInputScreen
        end
    else 状态不存在
        Auth-->>App: false
        App->>App: 显示 PasswordInputScreen
    end
```

### 类型定义

```typescript
// 在 src/types/index.ts 中添加

// 认证相关类型
export interface AuthStatus {
  verified: boolean;
  updatedAt?: string;
}

// 数据库中的认证状态记录
export interface AuthStatusRecord {
  id: number;
  encrypted_status: string;
  updated_at: string;
}
```


## 正确性属性

*属性是一个特征或行为,应该在系统的所有有效执行中保持为真——本质上是关于系统应该做什么的正式陈述。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。*

### 属性 1: 密码生成规范

*对于任何*生成的密码,它应该恰好包含 12 个字符,并且所有字符都应该是字母(a-z, A-Z)或数字(0-9)。

**验证: 需求 1.1**

### 属性 2: 密码唯一性

*对于任何*生成的密码集合,不应该存在重复的密码。

**验证: 需求 1.1**

### 属性 3: 密码哈希一致性

*对于任何*密码字符串,对同一密码多次哈希应该产生相同的哈希值。

**验证: 需求 1.5, 6.1**

### 属性 4: 密码验证正确性

*对于任何*有效的密码,使用该密码进行验证应该返回成功;*对于任何*不在有效密码列表中的字符串,验证应该返回失败。

**验证: 需求 3.1, 6.3**

### 属性 5: 验证状态加密往返

*对于任何*验证状态(true 或 false),加密后再解密应该得到原始值。

**验证: 需求 3.2, 4.4, 6.2, 6.5**

### 属性 6: 应用路由状态机

*对于任何*应用状态:
- 当验证状态为 true 时,应用应该显示 ModeSelectScreen
- 当验证状态为 false 或不存在时,应用应该显示 PasswordInputScreen
- 当用户在 PasswordInputScreen 验证成功后,应该跳转到 ModeSelectScreen
- 当用户在 ModeSelectScreen 点击重新验证后,应该跳转到 PasswordInputScreen

**验证: 需求 2.1, 3.3, 3.4, 4.2, 4.3, 5.3**

### 属性 7: 验证状态持久化

*对于任何*验证成功的操作,验证状态应该被持久化到数据库,并且在应用重启后仍然可以读取。

**验证: 需求 3.2, 4.1**

### 属性 8: 密码文档完整性

*对于*生成的密码文档,它应该包含恰好 100 个条目,每个条目都包含原文密码和对应的哈希值。

**验证: 需求 1.3, 1.4**

### 属性 9: 错误提示正确性

*对于任何*错误的密码输入,界面应该显示"密码错误无法使用"的错误提示。

**验证: 需求 2.4**

### 属性 10: 验证状态清除

*对于任何*已验证的状态,调用清除操作后,数据库中不应该存在验证状态记录。

**验证: 需求 5.2**

## 错误处理

### 1. 密码验证错误

**场景**: 用户输入错误的密码

**处理**:
- 显示错误提示: "密码错误无法使用"
- 保持在密码输入页面
- 清空密码输入框
- 不记录失败次数(简化设计)

### 2. 数据库操作错误

**场景**: 读取或写入验证状态失败

**处理**:
- 记录错误日志到控制台
- 如果是读取失败,假设未验证状态
- 如果是写入失败,显示错误提示并允许重试
- 不阻止应用启动

### 3. 加密/解密错误

**场景**: 加密或解密操作失败

**处理**:
- 记录错误日志
- 如果是解密失败,清除损坏的验证状态
- 要求用户重新验证
- 显示友好的错误提示

### 4. 密码输入为空

**场景**: 用户未输入密码就点击提交

**处理**:
- 显示提示: "请输入密码"
- 不调用验证服务
- 保持在当前页面


## 测试策略

### 双重测试方法

本功能将采用单元测试和基于属性的测试相结合的方法:

- **单元测试**: 验证特定示例、边缘情况和错误条件
- **属性测试**: 验证跨所有输入的通用属性
- 两者互补,共同确保全面覆盖

### 单元测试重点

单元测试应该专注于:
- 特定的密码验证示例
- UI 组件的渲染和交互
- 数据库操作的成功和失败场景
- 路由导航的具体情况
- 错误处理的边缘情况

避免编写过多的单元测试——基于属性的测试会处理大量输入的覆盖。

### 基于属性的测试配置

**测试库**: fast-check (已在项目中)

**配置要求**:
- 每个属性测试最少运行 100 次迭代(由于随机化)
- 每个属性测试必须引用其设计文档属性
- 标签格式: **Feature: initial-password-authentication, Property {number}: {property_text}**

### 测试用例映射

#### 1. CryptoService 测试

**单元测试**:
- 测试 SHA-256 哈希生成
- 测试 AES 加密/解密
- 测试空字符串处理

**属性测试**:
- **属性 3**: 密码哈希一致性
  - 生成随机密码字符串
  - 多次哈希并验证结果一致
  
- **属性 5**: 验证状态加密往返
  - 生成随机布尔值
  - 加密后解密,验证值不变

#### 2. AuthService 测试

**单元测试**:
- 测试有效密码验证成功
- 测试无效密码验证失败
- 测试验证状态的保存和读取

**属性测试**:
- **属性 4**: 密码验证正确性
  - 生成有效密码列表和随机无效密码
  - 验证所有有效密码返回 true
  - 验证所有无效密码返回 false
  
- **属性 7**: 验证状态持久化
  - 随机设置验证状态
  - 验证读取的状态与设置的一致

#### 3. PasswordGenerator 测试

**单元测试**:
- 测试生成 100 个密码
- 测试密码文档格式

**属性测试**:
- **属性 1**: 密码生成规范
  - 生成多组密码
  - 验证每个密码长度为 12
  - 验证每个字符都是字母或数字
  
- **属性 2**: 密码唯一性
  - 生成密码集合
  - 验证没有重复
  
- **属性 8**: 密码文档完整性
  - 生成文档
  - 验证包含 100 个条目
  - 验证每个条目包含原文和哈希

#### 4. PasswordInputScreen 测试

**单元测试**:
- 测试组件渲染
- 测试密码可见性切换
- 测试提交按钮点击
- 测试错误提示显示

**属性测试**:
- **属性 9**: 错误提示正确性
  - 生成随机无效密码
  - 提交并验证错误提示显示

#### 5. App 路由测试

**单元测试**:
- 测试未验证时显示密码输入页面
- 测试已验证时显示模式选择页面
- 测试验证成功后的页面跳转

**属性测试**:
- **属性 6**: 应用路由状态机
  - 生成随机验证状态
  - 验证页面显示符合状态机规则

#### 6. 重新验证功能测试

**单元测试**:
- 测试重新验证按钮存在
- 测试点击后清除状态
- 测试页面跳转

**属性测试**:
- **属性 10**: 验证状态清除
  - 设置验证状态
  - 调用清除操作
  - 验证数据库中不存在记录

### 测试数据生成

使用 fast-check 的生成器:

```typescript
// 密码生成器
const passwordArbitrary = fc.stringOf(
  fc.constantFrom(...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'),
  { minLength: 12, maxLength: 12 }
);

// 验证状态生成器
const verificationStatusArbitrary = fc.boolean();

// 无效密码生成器(不在有效列表中)
const invalidPasswordArbitrary = fc.string().filter(
  s => !VALID_PASSWORD_HASHES.includes(hashPassword(s))
);
```

### 集成测试

除了单元测试和属性测试,还应该包括端到端的集成测试:

1. **完整验证流程**:
   - 启动应用(未验证状态)
   - 输入正确密码
   - 验证跳转到模式选择页面
   - 重启应用
   - 验证直接进入模式选择页面

2. **重新验证流程**:
   - 已验证状态启动
   - 点击重新验证
   - 验证跳转到密码输入页面
   - 输入密码重新验证

3. **错误处理流程**:
   - 输入错误密码
   - 验证显示错误提示
   - 验证保持在密码输入页面

## 实现注意事项

### 1. 安全性考虑

- 密码哈希使用 SHA-256(单向,不可逆)
- 验证状态使用 AES 加密(可逆,用于读取)
- 不在日志中记录密码原文
- 密码文档(passwords.md)应该添加到 .gitignore

### 2. 性能考虑

- 密码哈希数组在内存中(100 个哈希值,占用空间小)
- 验证时线性搜索(O(n),但 n=100,性能可接受)
- 数据库操作异步执行,不阻塞 UI

### 3. 用户体验

- 密码输入界面简洁明了
- 错误提示清晰友好
- 验证过程显示加载状态
- 支持密码可见性切换

### 4. 可维护性

- 服务层职责清晰分离
- 加密逻辑集中在 CryptoService
- 认证逻辑集中在 AuthService
- 易于扩展(如添加密码过期功能)

### 5. 兼容性

- 与现有 DatabaseService 集成
- 不影响现有功能
- 使用现有的 React Native 组件
- 遵循现有的代码风格和命名约定


/**
 * Password Generator Script
 * 
 * 【小白解释】
 * 这个脚本用于生成初始密码和密码文档。
 * 它会生成 100 个随机密码，计算它们的哈希值，并生成一个 Markdown 文档。
 * 
 * 【使用方法】
 * 运行命令: npx ts-node scripts/generatePasswords.ts
 * 
 * 【输出】
 * 1. passwords.md - 包含所有密码和哈希值的文档
 * 2. 控制台输出 - 可以复制到 AuthService 中的哈希数组
 */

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
 * 【作用】把密码数组转换成哈希值数组
 * 【算法】使用 SHA-256 单向哈希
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
 * 【作用】生成包含密码和哈希值的 Markdown 文档
 * 【格式】表格形式，包含序号、原文密码、SHA-256 哈希值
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

/**
 * 主函数 - 执行密码生成流程
 */
function main() {
  console.log('开始生成密码...\n');

  // 1. 生成 100 个 12 位密码
  const passwords = generatePasswords(100, 12);
  console.log(`✓ 已生成 ${passwords.length} 个密码`);

  // 2. 生成哈希值数组
  const hashes = generatePasswordHashes(passwords);
  console.log(`✓ 已生成 ${hashes.length} 个哈希值`);

  // 3. 生成 Markdown 文档
  const document = generatePasswordDocument(passwords, hashes);
  const outputPath = path.join(process.cwd(), 'passwords.md');
  fs.writeFileSync(outputPath, document, 'utf-8');
  console.log(`✓ 已生成密码文档: ${outputPath}\n`);

  // 4. 输出哈希数组（用于复制到 AuthService）
  console.log('='.repeat(80));
  console.log('以下是哈希值数组，可以复制到 AuthService.ts 中:');
  console.log('='.repeat(80));
  console.log('\nconst VALID_PASSWORD_HASHES: string[] = [');
  hashes.forEach((hash, index) => {
    const comma = index < hashes.length - 1 ? ',' : '';
    console.log(`  '${hash}'${comma}`);
  });
  console.log('];\n');
  console.log('='.repeat(80));

  console.log('\n✓ 密码生成完成！');
  console.log('\n下一步:');
  console.log('1. 将上面的哈希数组复制到 src/services/AuthService.ts');
  console.log('2. 将 passwords.md 添加到 .gitignore');
  console.log('3. 妥善保管 passwords.md 文件\n');
}

// 执行主函数
main();

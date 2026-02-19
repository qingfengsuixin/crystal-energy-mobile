/**
 * AuthService - 认证服务
 * 
 * 【小白解释】
 * 这个服务负责密码验证和验证状态管理。
 * 就像一个门卫，检查用户输入的密码是否正确，
 * 并记住用户是否已经通过验证。
 * 
 * 【主要功能】
 * 1. 密码验证：检查用户输入的密码是否在有效密码列表中
 * 2. 状态管理：保存、读取、清除验证状态
 * 3. 加密存储：所有状态都以加密形式存储在数据库中
 */

import {cryptoService} from './CryptoService';
import {databaseService} from './DatabaseService';

/**
 * 有效密码的 SHA-256 哈希值数组
 * 
 * 【说明】
 * 这些哈希值是从 passwords.md 文档中提取的
 * 每个哈希值对应一个有效的12位密码
 * 
 * 【安全性】
 * 只存储哈希值，不存储原文密码
 * 即使代码泄露，也无法反推出原始密码
 */
const VALID_PASSWORD_HASHES: string[] = [
  'f0e4794a506340b5d8a14f6b47426e6b23c3b10b5a10a26df4616dc85f1515f5',
  '1ee614f6f597379e74d00d51c8c9c29a186853a1680e18551bad9d464e651a8a',
  '5c8e209fcb19925a64d387f6917f7f5692f6be2239566bc8982967efa26df210',
  '06f9d03a18d4b76458069523b48990e1e35cff20b74d507535323987b9725e15',
  'b29ad72135d18ebf7b2a4a157078532de2fbbf68068853e5fe140d68373cb5ff',
  '85c2f8bdbe145162430da502bdc128236eeabe683ecaf369f703e81770ee3ea1',
  'ff582401874a32ec4f378f9e4b4ee1dbea41416f14f1d3e611491697a26b3a28',
  'f1342b6f293182b785c9d965222cb6bb815f90c41881ee5771b3754719f9ee78',
  '1fcc34f2de17c1222e0ab7a8d74d7d120a73bfc9a1abd584c46425192bf86a6c',
  '784b5aa4e34e33d2f70518917863b24490d939caaee8e224676639e5c4e621cb',
  '56f7d286049060a056dc8bddd8b8a4356d39bf83e422fa06632d9197e35a0136',
  '281e55fa4abc7065bd17477b4b0e59d7864809e0c59cf07ab737943850e00304',
  '2d5cb3c1a2f1e5a93313b04222608c0d3c0885a3bebfb34db46e6359e8d8b3e0',
  'c49cc1ffbd1c6b0bf7b90a8a0de0b2f0ec4d92d2040cb1869f2c3f20eaf0ed0a',
  '1456b5b03e3b7117530edeca03b1b1bce8dfe6a02e31964ef56b1e7c7e1e1647',
  '153fbb019d61faa692f9c6040ea50acce48ee19ed9f4b58f42b785a3cec69761',
  '66b227497ace3d3e07b08aa53fc2a59f08c48ae3e8b59c118eccebc2e5b4189b',
  '34449f5c43cc89e7a52c71bbecda0175ec2230595f84ca6abee0ccc1c9780d38',
  'a73f948e48db8224c463b9024d5a4de8c6bb2cd79ac9e1b2bf8d812add8c9a92',
  '6428684094baf8fd3f5d0e52e51765a2333fa5a283bd2d77b3b218b1cfa13331',
  '760aec93513e990d9f073a1fc4fb68a698f9cf55da355017e0fbba4e2173e213',
  'df8bcf01e63cb304082aef5fbb0ad9cd05a45a99fb31b561997ed62467892762',
  '9daa7e6be8c34c8eb17818e32bbfb930eab146b28da4cc9dd4237a7a48ed3fde',
  'ed4defd78a26c424ce63765da1814ca9d9528059c1de60a5fccbd7758d8ffc42',
  '0b7975de781ed15d10a60b72f61d92c17f05bd8b4a212943424427ed4b138434',
  'eb12325a864634edd975e9bfe7efb0d2250e36f97b8aad571c7d44e21995fe1a',
  '1d0d86a5d7f021a9162727a70bea8c99e09f5274c386eedac6c005b82da26fe7',
  '0aa1a5047a65280c3e2e56524d05446e1e3af88f25fe2f62dfede9228e2228fc',
  '32a50be11046923c90252ab5346d84e8c1fe01d0afa21f6aa06aa2c626c7c268',
  'fd69dba7eca68b75b3c0193fb55f9c3e29be0e81cde9e2274703c4d3e34e614f',
  '2cf1daf1327b4f1acd0700c042775174b276db4dd78d6fee34e84129f9540c43',
  '50dab97277d4bb95c3561702f3765fa580e3dc67fc865cf9a9c88fee9c5f209c',
  '3f98b561eb4306eb0ca31b4687a6e534facbea13226b4395a268d51a4518d2fd',
  'dc0c74361d5a2318a6d504b26672cba85fc8b7d6a79d33bda582ad53220e63a6',
  '53ef2785642affcab5bb6cb9285510c7e12f881ce185eb5a9b3dd33f6ad6035d',
  'c4747941204b54e770615b859db4fbed3acdff5fef3cccdcdbb3fbe5f5f013af',
  'b8d8476998dc546feaf38febc2a65ae0d44d17dbd6046d47419d405b036c900e',
  'e254eae1cd3f74eecfe915ef5735d8ee46af6725bb9f3bb212f39cc5960ee1e1',
  'f2fe4328976194e74b3cbef224e447cd9b89a96e8a5255ef9517bf97e07ecba2',
  '042edf33906695b790d88df32cb5c9f607df1320c0d8a38f2d3654bb46189cf3',
  '5e67feba513b3740d67c0db0641cdc26c1d691dd15da325f006cbd8e73a50f77',
  '12248bb0693e4a338ecc6229201a90289bd9e1db936d9be9ba9178473ecf63aa',
  '8f828e71748f7aa8d67c3d560590880347bbec3c7d3fe1691d4e1047395b3ce5',
  'dd5c3662154c0ec5b64e4ab90c8fc9feb7fbd3ff4db5f297701313756d9b213a',
  'c4e6ca6ae4d43d237b531800c2559a66a76b5f32a06148798f259ee92e261aeb',
  'c996cdb8035c6aa8e3c893885139d4a624d4841c0a8ab153e80e232bb9194501',
  '22c27a0e4f483dbac8aefa494eb0db31157f1585367a65bdf8ace824485791ae',
  'e59956de9c8b2e7d141028b0b726312a81f24d7babf0328b8c5cb037f71c806c',
  '330e1caaabd5d7e7450e40d295dbb8593260f50b184ba60268b55aba9e89acc5',
  'b260dd00530227c8f36c4b0863545aad2763096f09804bb2899afabe2a40b712',
  '76724cd4ece807308220da6a6bfec5333c1b941d9e92e65ae511d6b591210870',
  '98cf39d36ee7349e07d1a8308fc984d9d19242b51f46bf05f51fa4596166067e',
  '2666997a8233b1ff1637626e8b9bb1ff06055e2b16e9cd1714b6cf1bcee376b6',
  'd78ba909b153a7a8a95a198dda8c485937230180625afbdf4294d71fe59bcb31',
  'a07cd1b485865ea03669340687abd836f8d8ef5efb9bb315c4c3dea1df47bc1e',
  '16b1f5e303badc1f757140e2980a7a46abd366de3eb49598c10098783281a347',
  '5d51c74e3dceb1543a992e4487e3976cd06fee256e931c8f13a1e8333c6c37b6',
  'f1506dee648514228ed0833bfeed6ac7dfcbc27934c59b72598ac39eacafa656',
  '05e3faa59bc43b3e7d668003c6814a21d44d82a40d51c753bda8c124271d6a24',
  '1b503b78ccef5480eb0c81194eeb63d0150b56dbf3c540c3a57d78b756e77c7b',
  '034ba79841a5f7526f077b945bb26ce5a9decab5b16dabc3b799c23fafa4354e',
  '97f5862f39c1c8708bc8240856bab9a251d707790f68db0e5ac7a11ae5eca559',
  '8efede58dac637788e9c7c8e4ffba531f4188ed3b3e900853ed1b608b5487d0b',
  'e3f9fe0beb84c6007abd07d43ba0fecb2be2cc6c2d84afe47366703315c9d8de',
  '3da952a2f8770f523a632cc34dcf43e363b4250c62b2b14f8565defb2fde142c',
  '896926b27906f6cf25a6badfbeb6cdbb8ab0bddd100c827a9e7909a54c6ec025',
  'e0aa39f1177e888abba68ce62d5c2703073e8b6ebc19a301480946c58aa19f9c',
  'c65e103654e8176e02c780a6fb9d0d3535dbce7eb212e656bf580bcb170cd6fc',
  'f4d884d435997d92bd8818ce1823f4fe365910e1750772a4d269c14444ee95d4',
  'f869540e647914ac635b03a9231de2def703cb0b1a03665644be83cea3c2f335',
  '98fca036152c7578bdb11589b48dc2e8b9ab602b08ac3aac5069cd4447bfc1b4',
  '0b114d1b5777d97ade3a771844131a57a0cdcc053b456d59d6bb89f931254b31',
  '39e631d216c97fa1274c67e2216c7d5eabc6d33e6e18aadfed8b756b526af59c',
  '0c1c96386c215ef43b392608241408051a21a877db04e0d3fb659d110f660a00',
  '5fff5aeb308146ed05bf7cafaf26f64e84b6cde1fd2374216721fd707ddcb8c9',
  '1b29ac3acb5a0fdbf36fc012f95703b19e717fd8907076bd4fef4cafa0f9b448',
  '30781eb411ed6025084e1c997f6c7dd441c63a8f51259fd0de8f8a29e292e32f',
  '2ba55781516766561139dd3c96027e74a7d99eac9f94e67829f41a03be437f98',
  '1a7cc9bc8dc9aa57c75f5afb00972f4a02fd227998b7b31508ec4726ea6c892e',
  '5f58f46fc5fbd2913d441b87c230993769250ade1e953bec5ecdac2a3612f269',
  '11fd1842767c6c0a2b189799073e5d5f01bf15d812c68b72b07cf66955d86746',
  '88c421c09a70773f37249d8c0f0656febdbf7bcfb40408e97c753082377a2489',
  '916ffc0673aa2af90b88fbeef1ac60cd11d33e921dfbde7d340c0e3536c6db62',
  '6dbc4cee5c8490e5e6a7daf1efc6e3b885b70ed07cbc2f944cc340ee0c874b64',
  '765611b1fba03438e1ef8869a2d079dbe52092c46aa808d3bc3cb04ceaf462dd',
  '152683b41f5783e081c0954e15b8a6dd7303b49126f512c421970b8d2d63589b',
  '37cd7300d2a9d53629c3a8627827a91ec796afe2d95b4f452430108e7d72498e',
  '8ee7509671c7ab59447343eafe895d5a51cf530b85e93fe7a27fbd1d25a7ce26',
  'fa4519a9009a39d0f529068a97a92de1751400ef9920c1434fcb13a04c5a2c9f',
  'cef98d1451eed8742a0a57522a963e3ead4ceecd913ae6f08f07f353beadcd6c',
  '4ce186574cd68c449f882e49a15605fe274544b5c1c0df138c719733c869738e',
  '737a53e0f7f22eb1edc5cfd1bd71bf47c549fc73702a18c3c1328925112f2814',
  '88d31fce24daddbdedaadffa8ebc9b4d84cdf97d10684f14f24350f04bc9d982',
  '850c3525b0a7d4b69cff5a8fae4895433732c69bf4523c4bde50b6a604e011b5',
  'eeac36b5467ca68afbf0c37cf7be5985f62978ba86520946794f247d0d34dc0b',
  '09dc77800bd65a898ebdd3b23a75c7765071d85dae30c0be5b5c58e61a774bd4',
  'cb437bd30c25948e81d89ee8374fb0c128bf96a66c72371a4bf5c13cbf82bd52',
  'bd47eac40a5134fb563512de308c38c39e234a4c392b547b5bf5e22ae5147961',
  'b8006b569303ca86e1d8b8391a5741f52188aaa2fd150567c348e1cab72f7ca8',
  '7afbf347b2766d123eb4f2ac9868ccd1987d0ee5204b874cd2bdd12b7f4e5b51',
];

/**
 * AuthService 类
 * 提供密码验证和验证状态管理功能
 */
class AuthService {
  /**
   * 验证用户输入的密码
   * 
   * 【作用】检查用户输入的密码是否在有效密码列表中
   * 
   * 【处理步骤】
   * 1. 对用户输入的密码进行 SHA-256 哈希
   * 2. 遍历 VALID_PASSWORD_HASHES 数组
   * 3. 如果找到匹配的哈希值，返回 true
   * 4. 如果遍历完都没找到，返回 false
   * 
   * @param password - 用户输入的密码
   * @returns Promise<boolean> - 如果密码有效返回 true，否则返回 false
   * 
   * @example
   * const isValid = await authService.verifyPassword('B60VUHV0uTUG');
   * if (isValid) {
   *   console.log('密码正确');
   * } else {
   *   console.log('密码错误');
   * }
   */
  async verifyPassword(password: string): Promise<boolean> {
    try {
      // 对输入密码进行哈希
      const inputHash = cryptoService.hashPassword(password);
      
      // 遍历有效密码哈希数组，查找匹配项
      for (const validHash of VALID_PASSWORD_HASHES) {
        if (inputHash === validHash) {
          return true; // 找到匹配，密码有效
        }
      }
      
      return false; // 没有找到匹配，密码无效
    } catch (error) {
      console.error('密码验证失败:', error);
      return false;
    }
  }

  /**
   * 获取当前验证状态
   * 
   * 【作用】从数据库读取验证状态并解密
   * 
   * 【处理步骤】
   * 1. 从数据库读取加密的验证状态
   * 2. 如果不存在，返回 false（未验证）
   * 3. 如果存在，使用 CryptoService 解密
   * 4. 返回解密后的布尔值
   * 
   * @returns Promise<boolean> - 如果已验证返回 true，否则返回 false
   * 
   * @example
   * const isVerified = await authService.getVerificationStatus();
   * if (isVerified) {
   *   // 用户已验证，跳转到主页面
   * } else {
   *   // 用户未验证，显示密码输入页面
   * }
   */
  async getVerificationStatus(): Promise<boolean> {
    try {
      // 从数据库读取加密的验证状态
      const encryptedStatus = await databaseService.getVerificationStatus();
      
      // 如果不存在，返回 false
      if (encryptedStatus === null) {
        return false;
      }
      
      // 解密并返回验证状态
      return cryptoService.decryptVerificationStatus(encryptedStatus);
    } catch (error) {
      console.error('获取验证状态失败:', error);
      return false; // 出错时默认返回未验证状态
    }
  }

  /**
   * 设置验证状态
   * 
   * 【作用】加密验证状态并存储到数据库
   * 
   * 【处理步骤】
   * 1. 使用 CryptoService 加密验证状态
   * 2. 将加密后的字符串存储到数据库
   * 
   * 【调用时机】密码验证成功后调用
   * 
   * @param verified - 验证状态（true 表示已验证，false 表示未验证）
   * @returns Promise<void>
   * 
   * @example
   * // 密码验证成功后
   * await authService.setVerificationStatus(true);
   */
  async setVerificationStatus(verified: boolean): Promise<void> {
    try {
      // 加密验证状态
      const encryptedStatus = cryptoService.encryptVerificationStatus(verified);
      
      // 存储到数据库
      await databaseService.saveVerificationStatus(encryptedStatus);
    } catch (error) {
      console.error('设置验证状态失败:', error);
      throw error; // 抛出错误让调用者处理
    }
  }

  /**
   * 清除验证状态
   * 
   * 【作用】删除数据库中的验证状态记录
   * 
   * 【调用时机】用户点击"重新验证"按钮时调用
   * 
   * @returns Promise<void>
   * 
   * @example
   * // 用户点击重新验证按钮
   * await authService.clearVerificationStatus();
   * // 然后跳转到密码输入页面
   */
  async clearVerificationStatus(): Promise<void> {
    try {
      await databaseService.deleteVerificationStatus();
    } catch (error) {
      console.error('清除验证状态失败:', error);
      throw error;
    }
  }

  /**
   * 获取有效密码哈希数组（只读）
   * 
   * 【作用】提供对有效密码哈希数组的只读访问
   * 【用途】主要用于测试
   * 
   * @returns string[] - 有效密码哈希数组的副本
   */
  getValidPasswordHashes(): string[] {
    return [...VALID_PASSWORD_HASHES];
  }
}

// 导出单例实例
export const authService = new AuthService();
export default authService;

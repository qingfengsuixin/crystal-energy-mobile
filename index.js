/**
 * @format
 */

// 必须在最前面导入，为整个应用提供加密随机数支持
import 'react-native-get-random-values';

// 验证 crypto.getRandomValues 是否可用
if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
  console.log('✓ crypto.getRandomValues 已成功加载');
} else {
  console.warn('✗ crypto.getRandomValues 未加载');
}

import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';

AppRegistry.registerComponent(appName, () => App);

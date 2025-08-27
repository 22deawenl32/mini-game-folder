// 简化的cpmjluoj模块导入测试
console.log('开始测试cpmjluoj模块导入');

try {
  // 使用相对路径导入
  const cpmj逻辑 = require('./subpackages/sub-dish-core/cpmjluoj.js');
  console.log('导入成功! 模块包含以下方法:');
  console.log(Object.keys(cpmj逻辑).join(', '));
} catch (e) {
  console.error('导入失败:', e.message);
  console.error('错误堆栈:', e.stack);
}

console.log('测试完成');
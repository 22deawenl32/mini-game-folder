// test_fix_effect.js
// 测试修复效果的脚本

console.log('开始测试修复效果...');

// 引入分包加载管理器
const subpackageLoader = require('./code/common/subpackageLoader.js');

// 测试1: 测试subpackageLoader是否正常工作
console.log('测试1: 检查分包加载管理器...');
console.log('subpackageLoader是否存在:', !!subpackageLoader);
console.log('subpackageLoader.loadSubpackage方法是否存在:', typeof subpackageLoader.loadSubpackage === 'function');
console.log('subpackageLoader.loadSubpackages方法是否存在:', typeof subpackageLoader.loadSubpackages === 'function');

// 测试2: 加载核心分包并检查模块
console.log('\n测试2: 加载核心分包...');
subpackageLoader.loadSubpackages(['sub-dish-core', 'sub-daizhi', 'sub-yinye', 'sub-clk', 'sub-cook', 'sub-caiban', 'sub-ok'], () => {
  console.log('所有核心分包加载完成，开始检查模块...');

  try {
    // 检查gameluoj.js中的模块
    console.log('\n检查gameluoj.js相关模块:');
    const gameluoj = require('./code/game/gameluoj.js');
    console.log('gameluoj加载成功:', !!gameluoj);
  } catch (err) {
    console.error('gameluoj加载失败:', err.message);
  }

  try {
    // 检查daoysxr.js中的模块
    console.log('\n检查daoysxr.js相关模块:');
    const daoysxr = require('./subpackages/sub-cook/daoysxr.js');
    console.log('daoysxr加载成功:', !!daoysxr);
  } catch (err) {
    console.error('daoysxr加载失败:', err.message);
  }

  try {
    // 检查okluoj.js中的模块
    console.log('\n检查okluoj.js相关模块:');
    const okluoj = require('./subpackages/sub-ok/okluoj.js');
    console.log('okluoj加载成功:', !!okluoj);
  } catch (err) {
    console.error('okluoj加载失败:', err.message);
  }

  try {
    // 检查yinyeluoj.js中的模块
    console.log('\n检查yinyeluoj.js相关模块:');
    const yinyeluoj = require('./subpackages/sub-yinye/yinyeluoj.js');
    console.log('yinyeluoj加载成功:', !!yinyeluoj);
  } catch (err) {
    console.error('yinyeluoj加载失败:', err.message);
  }

  console.log('\n测试完成，请查看以上输出确认修复效果。');
});

// 防止脚本过早退出
setTimeout(() => {}, 5000);
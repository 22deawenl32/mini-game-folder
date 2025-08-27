// test_entry.js
// 微信小游戏环境中的测试入口文件

console.log('测试入口文件加载完成');

// 引入分包加载管理器
const subpackageLoader = require('./code/common/subpackageLoader.js');

// 等待游戏引擎初始化完成
wx.onLoad(() => {
  console.log('游戏引擎初始化完成，开始测试...');
  startTest();
});

// 如果游戏引擎已经初始化完成
if (typeof wx !== 'undefined' && wx.getSystemInfoSync) {
  console.log('游戏引擎已初始化，立即开始测试...');
  startTest();
}

function startTest() {
  console.log('开始测试修复效果...');
  console.log('测试1: 检查分包加载管理器...');
  console.log('subpackageLoader是否存在:', !!subpackageLoader);
  console.log('subpackageLoader.loadSubpackage方法是否存在:', typeof subpackageLoader.loadSubpackage === 'function');
  console.log('subpackageLoader.loadSubpackages方法是否存在:', typeof subpackageLoader.loadSubpackages === 'function');

  console.log('\n测试2: 加载核心分包...');
  subpackageLoader.loadSubpackages(['sub-dish-core', 'sub-daizhi', 'sub-yinye', 'sub-clk', 'sub-cook', 'sub-caiban', 'sub-ok'], () => {
    console.log('所有核心分包加载完成，开始检查模块...');

    // 检查gameluoj.js中的模块
    console.log('\n检查gameluoj.js相关模块:');
    try {
      const gameluoj = require('./code/game/gameluoj.js');
      console.log('gameluoj加载成功:', !!gameluoj);
    } catch (err) {
      console.error('gameluoj加载失败:', err.message);
    }

    // 检查daoysxr.js中的模块
    console.log('\n检查daoysxr.js相关模块:');
    try {
      const daoysxr = require('./subpackages/sub-cook/daoysxr.js');
      console.log('daoysxr加载成功:', !!daoysxr);
    } catch (err) {
      console.error('daoysxr加载失败:', err.message);
    }

    // 检查okluoj.js中的模块
    console.log('\n检查okluoj.js相关模块:');
    try {
      const okluoj = require('./subpackages/sub-ok/okluoj.js');
      console.log('okluoj加载成功:', !!okluoj);
    } catch (err) {
      console.error('okluoj加载失败:', err.message);
    }

    // 检查yinyeluoj.js中的模块
    console.log('\n检查yinyeluoj.js相关模块:');
    try {
      const yinyeluoj = require('./subpackages/sub-yinye/yinyeluoj.js');
      console.log('yinyeluoj加载成功:', !!yinyeluoj);
    } catch (err) {
      console.error('yinyeluoj加载失败:', err.message);
    }

    console.log('\n测试完成，请查看以上输出确认修复效果。');
  });
}

// 导出测试函数，方便在其他地方调用
module.exports = {
  startTest
};
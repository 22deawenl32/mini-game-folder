// test_fix_validation.js
// 简单的修复验证脚本

console.log('开始验证修复效果...');

// 引入分包加载管理器
const subpackageLoader = require('./code/common/subpackageLoader.js');

// 加载所有相关分包
subpackageLoader.loadSubpackages(['sub-dish-core', 'sub-daizhi', 'sub-yinye', 'sub-clk', 'sub-cook', 'sub-ok'], () => {
  console.log('所有核心分包加载完成，开始验证模块...');

  try {
    // 验证okluoj.js是否加载成功
    console.log('\n验证OK按钮模块:');
    const okButtonLogic = require('./subpackages/sub-ok/okluoj.js');
    console.log('OK按钮模块加载成功:', !!okButtonLogic);
    if (okButtonLogic && typeof okButtonLogic.init === 'function') {
      console.log('OK按钮模块初始化函数存在，调用初始化...');
      okButtonLogic.init();
      console.log('OK按钮模块初始化完成');
    }
  } catch (err) {
    console.error('OK按钮模块加载失败:', err.message);
  }

  try {
    // 验证gameluoj.js是否加载成功
    console.log('\n验证游戏逻辑模块:');
    const gameluoj = require('./code/game/gameluoj.js');
    console.log('游戏逻辑模块加载成功:', !!gameluoj);
  } catch (err) {
    console.error('游戏逻辑模块加载失败:', err.message);
  }

  try {
    // 验证kaizysxr.js是否加载成功
    console.log('\n验证烹饪渲染模块:');
    const 烹饪渲染 = require('./subpackages/sub-cook/kaizysxr.js');
    console.log('烹饪渲染模块加载成功:', typeof 烹饪渲染 !== 'undefined');
    if (烹饪渲染 && typeof 烹饪渲染.绘制扇形刻度 === 'function') {
      console.log('烹饪渲染模块功能正常');
    }
  } catch (err) {
    console.error('烹饪渲染模块加载失败:', err.message);
  }

  console.log('\n修复验证完成，请查看以上输出确认修复效果。');
});

// 导出测试函数，方便在其他地方调用
module.exports = {
  startTest: function() {
    console.log('手动启动验证测试...');
  }
};
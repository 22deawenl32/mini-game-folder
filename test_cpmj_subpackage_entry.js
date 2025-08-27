// cpmj模块分包入口测试脚本 - 微信小游戏环境专用
console.log('[测试] === 开始测试cpmj分包入口 [sub-dish-core] ===');

// 测试1: 检查分包系统是否可用
console.log('[测试] 测试1: 检查分包系统是否可用');
if (typeof wx !== 'undefined' && typeof wx.loadSubpackage !== 'undefined') {
  console.log('[测试] ✅ 分包系统可用');

  // 测试2: 加载sub-dish-core分包
  console.log('[测试] 测试2: 开始加载sub-dish-core分包...');
  wx.loadSubpackage({
    name: 'sub-dish-core',
    success: (res) => {
      console.log('[测试] ✅ sub-dish-core分包加载成功:', res);

      // 测试3: 尝试通过相对路径加载模块
      try {
        console.log('[测试] 测试3: 尝试通过相对路径加载cpmjluoj模块');
        const cpmjluoj = require('./subpackages/sub-dish-core/cpmjluoj.js');
        console.log('[测试] ✅ cpmjluoj模块加载成功');
        console.log('[测试] 模块方法列表:', Object.keys(cpmjluoj));
        console.log('[测试] === 测试完成 ===');
      } catch (error) {
        console.error('[测试] ❌ 模块加载失败:', error.message);
        console.log('[测试] 错误堆栈:', error.stack);
      }
    },
    fail: (err) => {
      console.error('[测试] ❌ sub-dish-core分包加载失败:', err);
    }
  });
} else {
  console.log('[测试] ❌ 分包系统不可用或在非微信小游戏环境运行');
}
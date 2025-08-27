// 直接测试cpmjluoj.js的加载
console.log('开始测试cpmjluoj.js的加载...');

// 模拟微信小程序API
if (typeof wx === 'undefined') {
  global.wx = {
    loadSubpackage: function(options) {
      console.log(`[模拟] 加载分包: ${options.name}`);
      // 模拟分包加载成功
      setTimeout(() => {
        options.success && options.success({ status: 'success' });
      }, 500);
    }
  };
  global.globalThis = global;
}

// 加载sub-dish-core分包
console.log('开始加载sub-dish-core分包...');
wx.loadSubpackage({
  name: 'sub-dish-core',
  success: (res) => {
    console.log('sub-dish-core分包加载成功:', res);
    try {
      // 尝试加载cpmjluoj.js
      const cpmjluoj = require('./subpackages/sub-dish-core/cpmjluoj.js');
      console.log('✅ 成功加载cpmjluoj.js');
      console.log('cpmjluoj方法:', Object.keys(cpmjluoj || {}));
    } catch (error) {
      console.error('❌ 加载cpmjluoj.js失败:', error.message);
    }
  },
  fail: (err) => {
    console.error('sub-dish-core分包加载失败:', err);
  }
});
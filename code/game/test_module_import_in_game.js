// 测试在code/game目录下导入cpmjluoj模块
console.log('开始测试code/game目录下导入cpmjluoj模块');

console.log('test_module_import_in_game.js: 开始加载sub-dish-core分包...');
wx.loadSubpackage({
  name: 'sub-dish-core',
  success: (res) => {
    console.log('test_module_import_in_game.js: sub-dish-core分包加载成功:', res);
    try {
      // 分包加载成功后再引用模块
      const cpmj逻辑 = require('../../subpackages/sub-dish-core/cpmjluoj.js');
      console.log('cpmjluoj模块导入成功! 模块方法:', Object.keys(cpmj逻辑).join(', '));
    } catch (e) {
      console.error('cpmjluoj模块导入失败:', e.message);
      console.error('错误堆栈:', e.stack);
    }
  },
  fail: (err) => {
    console.error('test_module_import_in_game.js: sub-dish-core分包加载失败:', err);
  }
});

// 在game.js中引入此测试文件即可运行
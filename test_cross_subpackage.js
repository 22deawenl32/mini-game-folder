// 测试跨分包引用
console.log('开始测试跨分包引用...');

// 先加载sub-clk分包
wx.loadSubpackage({
  name: 'sub-clk',
  success: () => {
    console.log('sub-clk分包加载成功');
    // 再加载sub-caiban分包
    wx.loadSubpackage({
      name: 'sub-caiban',
      success: () => {
        console.log('sub-caiban分包加载成功');
        try {
          // 尝试导入sub-caiban模块
          const caibanModule = require('subpackages/sub-caiban/game.js');
          console.log('成功导入sub-caiban模块');
          console.log('sub-caiban模块方法:', Object.keys(caibanModule));
        } catch (error) {
          console.error('导入sub-caiban模块失败:', error.message);
        }
      },
      fail: (err) => {
        console.error('sub-caiban分包加载失败:', err);
      }
    });
  },
  fail: (err) => {
    console.error('sub-clk分包加载失败:', err);
  }
});
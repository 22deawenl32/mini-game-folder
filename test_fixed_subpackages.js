// 测试修复后的分包模块导入 - 修正版
console.log('开始测试修复后的分包模块...');

// 测试函数：加载分包并导入模块
function 测试分包(分包名, 模块路径) {
  return new Promise((resolve, reject) => {
    console.log(`开始加载${分包名}分包...`);
    wx.loadSubpackage({
      name: 分包名,
      success: (res) => {
        console.log(`${分包名}分包加载成功:`, res);
        try {
          const 模块 = require(模块路径);
          console.log(`成功导入${分包名}模块`);
          console.log(`${分包名}模块方法:`, Object.keys(模块));
          resolve(模块);
        } catch (error) {
          console.error(`导入${分包名}模块失败:`, error.message);
          reject(error);
        }
      },
      fail: (err) => {
        console.error(`${分包名}分包加载失败:`, err);
        reject(err);
      }
    });
  });
}

// 依次测试分包
测试分包('sub-caiban', 'subpackages/sub-caiban/game.js')
  .then(() => {
    return 测试分包('sub-clk', 'subpackages/sub-clk/game.js');
  })
  .then(() => {
    console.log('所有分包测试完成');
  })
  .catch((error) => {
    console.error('测试失败:', error);
  });
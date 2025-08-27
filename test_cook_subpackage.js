// test_cook_subpackage.js
// 测试sub-cook分包加载和运行

// 模拟微信小游戏环境
globalThis.wx = {
  loadSubpackage: function(options) {
    console.log('加载分包:', options.name);
    // 模拟分包加载成功
    setTimeout(() => {
      console.log('分包加载成功:', options.name);
      options.success && options.success();
    }, 500);
  },
  createCanvas: function() {
    return {
      width: 375,
      height: 667,
      getContext: function() {
        return {
          save: () => {},
          restore: () => {},
          translate: () => {},
          rotate: () => {},
          drawImage: () => {},
          fillText: () => {},
          beginPath: () => {},
          arc: () => {},
          lineTo: () => {},
          closePath: () => {},
          stroke: () => {},
          fill: () => {},
          setTransform: () => {}
        };
      }
    };
  }
};

globalThis.global = globalThis;

alert = console.log;

// 测试函数
function testCookSubpackage() {
  console.log('开始测试sub-cook分包...');

  // 加载sub-cook分包
  wx.loadSubpackage({
    name: 'sub-cook',
    success: function() {
      console.log('sub-cook分包加载成功，开始初始化游戏...');

      try {
        // 引入sub-cook游戏逻辑
        const cookGame = require('./subpackages/sub-cook/game.js');

        // 创建canvas和ctx
        const canvas = wx.createCanvas();
        const ctx = canvas.getContext('2d');

        // 初始化游戏
        cookGame.init(canvas);

        console.log('sub-cook游戏初始化成功！');
        console.log('测试完成！');
      } catch (error) {
        console.error('sub-cook游戏初始化失败:', error);
      }
    },
    fail: function(error) {
      console.error('sub-cook分包加载失败:', error);
    }
  });
}

// 运行测试
setTimeout(testCookSubpackage, 100);
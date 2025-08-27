// 挖菜游戏分包测试脚本
console.log('开始测试挖菜游戏分包 [sub-wacai]');

// 模拟游戏上下文
const mockCtx = {
  canvas: { width: 375, height: 667 },
  drawImage: () => {},
  fillRect: () => {},
  clearRect: () => {}
};

// 尝试加载分包
try {
  const wacaiGame = require('./subpackages/sub-wacai/game.js');
  console.log('挖菜游戏分包加载成功');

  // 初始化游戏
  wacaiGame.init(mockCtx, mockCtx.canvas);
  console.log('挖菜游戏初始化成功');

  // 测试资源加载
  const resources = require('./subpackages/sub-wacai/wacairesources.js');
  console.log('资源加载模块加载成功');

  // 模拟资源加载回调
  resources.加载所有资源(() => {
    console.log('测试完成：挖菜游戏分包可以正常工作');
  });
} catch (error) {
  console.error('测试失败：', error);
}
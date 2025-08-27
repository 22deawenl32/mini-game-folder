// 挖菜游戏分包入口：subpackages/sub-wacai/game.js
const wacaiLogic = require('./wacailuoj.js'); // 挖菜游戏核心逻辑
const wacaiRender = require('./wacairender.js'); // 挖菜游戏渲染逻辑

module.exports = {
  init: function (ctx, canvas) {
    console.log('挖菜游戏分包 [sub-wacai] 初始化');
    
    // 初始化挖菜游戏
    wacaiLogic.初始化挖菜游戏(ctx, canvas);
  },
  
  destroy: function () {
    console.log('挖菜游戏分包 [sub-wacai] 销毁');
    wacaiLogic.stopGame();
  }
};
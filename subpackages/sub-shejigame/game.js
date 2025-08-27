// 射击游戏分包入口：subpackages/sub-shejigame/game.js
const shejiLogic = require('./shejigameluoj.js'); // 射击游戏核心逻辑
const shejiRender = require('./shejirender.js'); // 射击游戏渲染逻辑

// 暴露分包初始化方法（主包调用时触发）
module.exports = {
  init: function (canvas, ctx, 回调) {
    console.log('射击游戏分包 [sub-shejigame] 初始化');
    
    // 初始化射击游戏逻辑（传入画布、上下文和回调）
    shejiLogic.初始化射击游戏(canvas, ctx, 回调); // 传递回调函数
  },
  
  // 暴露分包销毁方法（与shejigameluoj.js的结束逻辑对应）
  destroy: function () {
    console.log('射击游戏分包 [sub-shejigame] 销毁');
    shejiLogic.结束游戏(); // 调用结束游戏方法（shejigameluoj.js中已暴露该方法）
  }
};
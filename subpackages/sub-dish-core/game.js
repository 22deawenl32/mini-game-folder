// subpackages/sub-dish-core/game.js
// 引入菜品核心逻辑
const cpmjLogic = require('./cpmjluoj.js');

module.exports = {
  init: function(ctx, canvas) {
    console.log('sub-dish-core 分包初始化');
    // 调用菜品核心模块初始化方法
    cpmjLogic.初始化(ctx, canvas);
  }
}
// subpackages/sub-diaoyu/game.js
// 引入钓鱼逻辑（注意：需替换为实际文件名，例如diaoyuluoj.js）
const diaoyuLogic = require('../../code/zcl/diaoyu/diaoyuluoj.js');

module.exports = {
  init: function(ctx, canvas) {
    console.log('sub-diaoyu 分包初始化');
    // 调用钓鱼模块初始化方法（根据实际逻辑调整）
    diaoyuLogic.初始化钓鱼游戏(ctx, canvas);
  }
};
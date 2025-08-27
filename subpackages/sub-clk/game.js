// subpackages/sub-clk/game.js
// 引入材料库主逻辑
const clkLogic = require('./clkluoj.js');
// 引入材料库绘制逻辑
const clkRender = require('./clkysxr.js');

module.exports = {
  init: function(ctx, canvas) {
    console.log('sub-clk 分包初始化');
    // 绘制材料库弹窗（示例）
    clkRender.绘制材料库弹窗(ctx, canvas);
  }
};
// subpackages/sub-caiban/game.js
// 引入菜板逻辑
const caibanLogic = require('./caibanluoj.js');
// 引入菜谱逻辑
const cpmjLogic = require('../sub-dish-core/cpmjluoj.js');

module.exports = {
  init: function(ctx, canvas) {
    console.log('sub-caiban 分包初始化');
    // 绘制菜板提示文字（示例）
    caibanLogic.绘制提示文字(ctx, canvas);
    // 绘制菜谱弹窗（示例）
    cpmjLogic.绘制菜谱弹窗(ctx, canvas);
  }
};
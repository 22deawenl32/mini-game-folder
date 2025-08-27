// 菜板按钮样式渲染文件
const 菜板逻辑 = require('./caibanluoj.js');

// 主渲染函数（供主游戏循环调用）
function 渲染菜板(ctx, canvas) {
  菜板逻辑.绘制菜板(ctx, canvas);
}

module.exports = {
  渲染菜板
};
// subpackages/sub-cook/game.js
// 引入切菜逻辑（dao模块）
const daoLogic = require('./daoluoj.js');
// 引入开煮逻辑（kaizhu模块）
const kaizhuLogic = require('./kaizluoj.js');
// 引入切菜渲染逻辑
const daoRender = require('./daoysxr.js');
// 引入开煮渲染逻辑
const kaizhuRender = require('./kaizysxr.js');

module.exports = {
  init: function(canvas) {
    console.log('sub-cook 分包初始化');
    // 初始化切菜功能（例如生成食材）
    daoLogic.生成食材(canvas);
    // 初始化开煮阶段数据（如需）
    kaizhuLogic.进入下一阶段(); // 示例：根据实际逻辑调整
  }
};
// subpackages/sub-daizhi/game.js
// 引入待制模块的核心逻辑（注意相对路径：从当前目录到code/daizhi的路径是../../code/daizhi）
const daizhiLogic = require('./daizluoj.js');
const daizhiRender = require('./daizysxr.js'); // 如需渲染逻辑也可引入

// 暴露分包入口初始化方法（供主包调用）
module.exports = {
  init: function(ctx, canvas) {
    console.log('sub-daizhi 分包初始化');
    // 调用待制模块的初始化逻辑（根据实际需求调整）
    daizhiLogic.每帧更新(ctx, canvas); // 例如调用每帧更新方法
  },
  // 如需其他入口方法（如销毁、暂停）可在此添加
  destroy: function() {
    console.log('sub-daizhi 分包销毁');
  }
};
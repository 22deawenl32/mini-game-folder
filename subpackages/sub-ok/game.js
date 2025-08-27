// subpackages/sub-ok/game.js
// 引入OK按钮主逻辑
const okLogic = require('./okluoj.js');

module.exports = {
  init: function() {
    console.log('sub-ok 分包初始化');
    // 初始化OK按钮逻辑
    okLogic.init();
  },
  destroy: function() {
    console.log('sub-ok 分包销毁');
    // 清理OK按钮相关资源
  }
};
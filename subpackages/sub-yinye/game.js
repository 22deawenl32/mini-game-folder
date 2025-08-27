// subpackages/sub-yinye/game.js
// 注意：原营业逻辑已迁移到sub-keren分包
// 本分包现在只包含暂停营业逻辑
const yinyeluoj = require('./yinyeluoj.js');

module.exports = {
  init: function() {
    console.log('sub-yinye 分包初始化');
    // 初始化营业状态
    // 这里可以添加具体的初始化代码
  },
  destroy: function() {
    console.log('sub-yinye 分包销毁');
    // 暂停营业
    yinyeluoj.暂停营业处理();
    // 清理营业相关资源
  }
};
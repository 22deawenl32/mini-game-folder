// subpackages/sub-keren/game.js
// 客人分包入口文件

const krluoj = require('./krluoj.js');

// 导出客人相关功能
module.exports = {
  init: function() {
    console.log('客人分包(sub-keren)初始化成功');
  },
  预加载客人图片: krluoj.预加载客人图片,
  客人进场动画: krluoj.客人进场动画,
  客人消失动画: krluoj.客人消失动画,
  渲染客人: krluoj.渲染客人,
  获取客人信息列表: krluoj.获取客人信息列表,
  获取座位信息: krluoj.获取座位信息
};
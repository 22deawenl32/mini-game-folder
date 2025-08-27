// 数据交互：本地存储、事件系统
// 移除了冗余的图片配置和加载逻辑，统一使用imageLoader.js

// 事件系统
const 事件监听器 = {};

// 注册事件监听器
function on(事件名, 回调函数) {
  if (!事件监听器[事件名]) {
    事件监听器[事件名] = [];
  }
  事件监听器[事件名].push(回调函数);
}

// 发布事件
function emit(事件名, ...参数) {
  if (事件监听器[事件名]) {
    事件监听器[事件名].forEach(回调函数 => {
      回调函数(...参数);
    });
  }
}

// 修复：直接操作本地存储，不依赖数据交互变量
function 扣除金钱(金额) {
  // 直接使用wx.getStorageSync，避免循环引用
  const 当前金钱 = wx.getStorageSync('金钱') || 1000;
  if (当前金钱 >= 金额) {
    wx.setStorageSync('金钱', 当前金钱 - 金额);
    return true;
  }
  return false;
}

// 拆分文字换行
function 拆分文字换行(文字) {
  const 每行最大长度 = 6;
  const 结果 = [];
  for (let i = 0; i < 文字.length; i += 每行最大长度) {
    结果.push(文字.slice(i, i + 每行最大长度));
  }
  return 结果;
}

// 本地存储读写
function 读取本地存储(键) {
  return wx.getStorageSync(键);
}

function 写入本地存储(键, 值) {
  wx.setStorageSync(键, 值);
}

// 更新幸福指数
function 更新幸福指数(值) {
  const 当前幸福指数 = wx.getStorageSync('幸福指数') || 0;
  const 新幸福指数 = 当前幸福指数 + 值;
  wx.setStorageSync('幸福指数', 新幸福指数);
  console.log('幸福指数已更新:', 新幸福指数);
  // 发布幸福指数更新事件
  emit('幸福指数更新', 新幸福指数);
  return 新幸福指数;
}

// 引入imageLoader的图片加载状态检查
function 所有图片加载完成() {
  // 假设imageLoader暴露了此方法
  const imageLoader = require('./imageLoader.js');
  return imageLoader.所有图片加载完成();
}

// 获取已加载的图片
function 获取图片(图片键) {
  const imageLoader = require('./imageLoader.js');
  return imageLoader.获取图片(图片键);
}

module.exports = {
  扣除金钱,
  所有图片加载完成,
  获取图片,
  拆分文字换行,
  读取本地存储,
  写入本地存储,
  on,
  emit,
  更新幸福指数
};

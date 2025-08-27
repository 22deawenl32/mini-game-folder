// subpackages/sub-yinye/yinyeluoj.js
// 营业逻辑模块
// 负责管理店铺营业状态、营业时间、营业流程等

const 数据交互 = require('../../code/game/gamedata.js');
const appState = require('../../code/game/appState.js');
const 客人逻辑 = require('../sub-keren/krluoj.js');

/**
 * 启动营业流程
 */
function 启动营业流程() {
  console.log('营业流程已启动');
  // 设置营业状态为开启
  appState.setIsBusinessOpen(true);
  // 初始化客人信息列表
  客人逻辑.初始化客人信息列表();
  // 清除待制队列数据
  数据交互.写入本地存储('daizData', { 当前待制菜品: null, 队列: [] });
  // 启动客人自动进场定时器
  const timer = setInterval(() => {
    // 只有在营业状态下才允许客人进场
    if (appState.getIsBusinessOpen()) {
      // 获取画布上下文和元素
      const canvas = wx.createCanvas();
      const ctx = canvas.getContext('2d');
      客人逻辑.客人进场动画(ctx, canvas);
    }
  }, 10000); // 每10秒尝试让一位客人进场
  
  // 保存定时器ID以便后续清除
  appState.set营业定时器(timer);
}

/**
 * 暂停营业处理
 */
function 暂停营业处理() {
  console.log('暂停营业处理...');
  
  // 清除营业定时器
  appState.清除营业定时器();
  
  // 初始化菜板等数据
  数据交互.写入本地存储('菜板数据', null);
  数据交互.写入本地存储('碟子数据', null);
  
  // 清空待制队列
  数据交互.写入本地存储('daizData', { 
    当前待制菜品: null, 
    队列: [] 
  });
  
  // 释放所有座位
  客人逻辑.释放所有座位();
}

module.exports = {
  启动营业流程,
  暂停营业处理
};
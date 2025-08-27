
const 数据交互 = require('../../code/game/gamedata.js');
const appState = require('../../code/game/appState.js'); // 引入状态管理

// 暂停营业处理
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
  const 座位信息 = [
    { 坐标: { x: canvas => canvas.width * 0.1, y: canvas => canvas.height * 0.18 }, 类型: '普通座位', 空闲: true },
    { 坐标: { x: canvas => canvas.width * 0.35, y: canvas => canvas.height * 0.18 }, 类型: '普通座位', 空闲: true },
    { 坐标: { x: canvas => canvas.width * 0.6, y: canvas => canvas.height * 0.18 }, 类型: '普通座位', 空闲: true }
  ];
  
  // 可以添加更多暂停营业的逻辑...
}

module.exports = {
  暂停营业处理
};
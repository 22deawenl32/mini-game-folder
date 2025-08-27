// code/game/appState.js
const 数据交互 = require('./gamedata.js');

// 从本地存储读取初始状态
let isBusinessOpen = 数据交互.读取本地存储('营业状态') || false;
let gameStarted = 数据交互.读取本地存储('gameStarted') || false;
let currentGame = null; // 当前游戏状态
let 待制菜品 = null; // 当前待制作的菜品
let isSubGameActive = false; // 子游戏是否激活

// 营业相关状态
let 营业定时器 = null;

module.exports = {
  // 营业状态管理
  getIsBusinessOpen: () => isBusinessOpen,
  
  // 游戏开始标记
  getGameStarted: () => gameStarted,
  setGameStarted: (value) => {
    gameStarted = value;
    数据交互.写入本地存储('gameStarted', value);
  },
  
  // 原始营业状态管理
  setIsBusinessOpen: (value) => {
    isBusinessOpen = value;
    数据交互.写入本地存储('营业状态', value);
  },
  
  // 游戏状态管理
  getCurrentGame: () => currentGame,
  setCurrentGame: (gameName) => {
    currentGame = gameName;
  },

  // 子游戏状态管理
  getIsSubGameActive: () => isSubGameActive,
  setIsSubGameActive: (value) => {
    isSubGameActive = value;
  },

  // 待制菜品管理
  get待制菜品: () => 待制菜品,
  set待制菜品: (dish) => {
    待制菜品 = dish;
  },
  
  // 营业定时器管理
  get营业定时器: () => 营业定时器,
  set营业定时器: (timer) => {
    营业定时器 = timer;
    数据交互.写入本地存储('营业定时器', timer);
  },
  清除营业定时器: () => {
    if (营业定时器) {
      clearInterval(营业定时器);
      营业定时器 = null;
      数据交互.写入本地存储('营业定时器', null);
    }
  }
};
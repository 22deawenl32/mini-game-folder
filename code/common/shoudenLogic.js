// code/common/shoudenLogic.js
const 数据交互 = require('../game/gamedata.js');
// 声明cpmj逻辑变量，稍后异步加载
let cpmj逻辑 = null;

// 异步加载cpmj逻辑模块
function 加载cpmj逻辑() {
  if (!cpmj逻辑) {
    return new Promise((resolve, reject) => {
      wx.loadSubpackage({
        name: 'sub-dish-core',
        success: () => {
          try {
            cpmj逻辑 = require('../../subpackages/sub-dish-core/cpmjluoj.js');
            console.log('shoudenLogic.js: 成功加载cpmj逻辑模块');
            resolve(cpmj逻辑);
          } catch (error) {
            console.error('shoudenLogic.js: 加载cpmj逻辑模块失败:', error);
            reject(error);
          }
        },
        fail: (err) => {
          console.error('shoudenLogic.js: 加载sub-dish-core分包失败:', err);
          reject(err);
        }
      });
    });
  }
  return Promise.resolve(cpmj逻辑);
}

// 确保cpmj逻辑已加载的辅助函数
async function ensureCpmjLoaded() {
  if (!cpmj逻辑) {
    await 加载cpmj逻辑();
  }
  return cpmj逻辑;
}

// 检查是否首次登录
function 检查首次登录() {
  // 首登状态以isFirstLoginDone为准
  return 数据交互.读取本地存储('isFirstLoginDone') !== true;
}

// 标记首登完成
function 标记首次登录完成() {
  // 设置全局首登完成标记
  数据交互.写入本地存储('isFirstLoginDone', true);
  // 清除首登状态标记
  数据交互.写入本地存储('isFirstLogin', false);
  console.log('首登流程已完成，已标记为非首次登录');
}

// 导入待制逻辑模块并初始化
function 初始化待制逻辑() {
  return new Promise((resolve) => {
    try {
      const 待制逻辑 = require('../../subpackages/sub-daizhi/daizluoj.js');
      待制逻辑.初始化待制数据();
      console.log('待制逻辑已初始化');
      resolve();
    } catch (error) {
      console.error('初始化待制逻辑失败:', error);
      resolve();
    }
  });
}

// 首登逻辑
async function 首登逻辑() {
  return new Promise(async (resolve) => {
    try {
      // 检查是否已完成首登
      if (数据交互.读取本地存储('isFirstLoginDone') === true) {
        console.log('首登流程已完成，跳过初始化');
        resolve();
        return;
      }

      // 确保cpmj逻辑已加载
      await ensureCpmjLoaded();

      // 初始化待制逻辑
      await 初始化待制逻辑();

      const 已解锁菜品 = cpmj逻辑.获取已解锁菜品();
      let 随机菜品;

      if (已解锁菜品.length > 0) {
        // 随机选择一个已解锁菜品
        随机菜品 = 已解锁菜品[Math.floor(Math.random() * 已解锁菜品.length)];
      } else {
        // 如果没有已解锁菜品，使用默认菜品
        随机菜品 = { 名称: "鸡汁大包", 状态: "unlocked" };
        console.warn('没有已解锁菜品，使用默认菜品');
      }

      wx.showModal({
        title: '欢迎首次登录！',
        content: `今天决定吃这个：${随机菜品.名称}`,
        confirmText: '确认',
        success: async (res) => {
          if (res.confirm) {
            // 设置首登状态
            数据交互.写入本地存储('isFirstLogin', true);
            数据交互.写入本地存储('今天吃的菜', 随机菜品.名称);
            console.log('首登菜品已选择：', 随机菜品.名称);
            resolve();
          }
        }
      });
    } catch (error) {
      console.error('首登逻辑执行失败:', error);
      // 出错时也解析Promise，避免阻塞
      resolve();
    }
  });
}

module.exports = {
  检查首次登录,
  标记首次登录完成,
  首登逻辑
};
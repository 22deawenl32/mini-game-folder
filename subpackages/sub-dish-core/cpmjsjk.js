// C:\Users\ZhuanZ(无密码)\WeChatProjects\minigame-5\subpackages\sub-dish-core\cpmjsjk.js
// 引入菜谱数据文件，根据实际情况调整路径，这里假设 cpmjdata.js 也在同目录
const cpmj数据 = require('./cpmjdata.js'); 

// 获取所有已解锁菜品
function 获取已解锁菜品() {
  return cpmj数据.页面
    .flatMap(page => page.菜品)
    .filter(dish => dish.状态 === "unlocked");
}

// 随机选一个已解锁菜品
function 随机选已解锁菜品() {
  const 已解锁菜品列表 = 获取已解锁菜品();
  if (已解锁菜品列表.length === 0) {
    console.error('无已解锁菜品！检查 cpmjdata.js 初始化，需至少有一个状态为 "unlocked" 的菜品');
    return null; 
  }
  return 已解锁菜品列表[Math.floor(Math.random() * 已解锁菜品列表.length)];
}

// 暴露方法，方便其他文件调用
module.exports = {
  获取已解锁菜品,
  随机选已解锁菜品
};
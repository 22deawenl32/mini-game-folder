// code/daizhi/daizluoj.js
const 待制数据模块 = require('./daizdata.js');
const 待制坐标 = require('./daizzuob.js');
const 待制渲染 = require('./daizysxr.js');
// 从subpackages/sub-daizhi到code/game目录需要两级../ (sub-daizhi→subpackages→项目根目录→code/game)
const 数据交互 = require('../../code/game/gamedata.js');

// 从待制数据模块中获取安全初始化函数
const { 安全初始化待制数据 } = 待制数据模块;

// 每帧更新待制板状态
async function 每帧更新(ctx, canvas) {
  const 本地待制数据 = 数据交互.读取本地存储('daizData') || {};
  // 检查当前菜品是否超时
  if (待制数据模块.检查超时()) {
    console.log('营业菜品超时，重置...');
    待制数据模块.重置当前菜品();
  }
  
  // 渲染当前待制菜品
  if (本地待制数据.currentDish) {
    await 待制渲染.绘制当前待制菜品(ctx, canvas, 本地待制数据.currentDish);
  }
  
  // 渲染待制队列
  if (本地待制数据.队列 && 本地待制数据.队列.length > 0) {
    await 待制渲染.绘制待制队列(ctx, canvas, 本地待制数据.队列);
  }
}

// 初始化待制数据（调用 daizdata.js 的安全初始化函数）
function 初始化待制数据() {
  return 安全初始化待制数据();
}

// 导出所有方法
module.exports = {
  每帧更新,
  初始化待制数据, // 导出初始化函数
  安全初始化待制数据, // 新增：直接导出安全初始化函数
  检查超时: 待制数据模块.检查超时,
  重置当前菜品: 待制数据模块.重置当前菜品,
  完成当前菜品: 待制数据模块.完成当前菜品,
  客人随机点单: 待制数据模块.客人随机点单,
  初始化自己吃的菜: 待制数据模块.初始化自己吃的菜
};
// OK按钮逻辑
// ./ 表示当前目录(subpackages/sub-ok)
const okData = require('./okdata.js');
// 从subpackages/sub-ok到code目录需要两级../ (../../)
const 数据交互 = require('../../code/game/gamedata.js');
// 引入分包加载管理器
const subpackageLoader = require('../../code/common/subpackageLoader.js');

// 声明模块变量
let 菜板数据;
let 菜板逻辑;
let 待制逻辑;
let 待制数据模块;
let 开煮逻辑;
let 切菜数据;

// 加载相关分包
subpackageLoader.loadSubpackages(['sub-caiban', 'sub-daizhi', 'sub-cook'], () => {
  // 加载分包成功后再引用模块
  菜板数据 = require('../sub-caiban/caibandata.js');
  菜板逻辑 = require('../sub-caiban/caibanluoj.js');
  待制逻辑 = require('../sub-daizhi/daizluoj.js');
  待制数据模块 = require('../sub-daizhi/daizdata.js');
  开煮逻辑 = require('../sub-cook/kaizluoj.js');
  切菜数据 = require('../sub-cook/daodata.js');
  console.log('相关分包加载完成，模块已初始化');
});
// 从subpackages/sub-ok到code目录需要两级../ (../../)
const eventBus = require('../../code/common/eventBus.js');
const appState = require('../../code/game/appState.js');

// 初始化OK按钮逻辑
function init() {
  // 从本地存储加载幸福指数
  globalThis.当前幸福指数 = 数据交互.读取本地存储('幸福指数') || 0;
  console.log('初始化幸福指数:', globalThis.当前幸福指数);

  // 初始化幸福指数坐标
  if (!globalThis.幸福指数坐标) {
    globalThis.幸福指数坐标 = { x: 40, y: 105 };
    console.log('初始化幸福指数坐标:', globalThis.幸福指数坐标);
  }

  // 监听切菜完成事件
  eventBus.on('切菜完成', handleCuttingComplete);
  console.log('OK按钮逻辑已初始化');
}

// 为兼容旧代码保留的函数名
function initOKButton() {
  init();
}

// 处理切菜完成事件 - 只设置得分，不显示OK按钮
function handleCuttingComplete(score) {
  // 仅设置得分，不显示OK按钮
  okData.setScore(score);
  // OK按钮会在开煮游戏结束后通过handleCookingComplete显示
}

// 清除切菜完成定时器
function 清除切菜完成定时器() {
  if (globalThis.切菜完成定时器) {
    clearTimeout(globalThis.切菜完成定时器);
    globalThis.切菜完成定时器 = null;
  }
}

// 处理匹配成功的逻辑
function 处理匹配成功(匹配结果, 切菜得分, 开煮得分) {
  // 计算幸福指数
  let 幸福指数;
  if (匹配结果.匹配类型 === 'direct') {
    // 路线1：匹配待制菜品
    幸福指数 = Math.round((切菜得分 + 开煮得分 ) / 2);
  } else {
    // 路线2：匹配其他菜品
    const 随机值 = Math.floor(Math.random() * 31) - 20; // -20 到 10
    幸福指数 = Math.round((切菜得分 + 开煮得分 ) / 2) + 随机值;
  }

  // 更新幸福指数并设置显示坐标
  if (!已获取今日幸福指数()) {
    数据交互.更新幸福指数(幸福指数);
    记录今日已获取幸福指数();
    globalThis.当前幸福指数 = 幸福指数;
    const 提示文本 = `完成菜品：${匹配结果.菜品.名称}！幸福指数+${幸福指数}`;
    wx.showToast({
      title: 提示文本,
      icon: 'none',
      duration: 2000
    });
  } else {
    // 今日已获取过幸福指数，从本地存储读取当前值
    globalThis.当前幸福指数 = 数据交互.读取本地存储('幸福指数') || 0;
    wx.showToast({
      title: `今日已获取过幸福指数，当前幸福指数: ${globalThis.当前幸福指数}`,
      icon: 'none',
      duration: 2000
    });
  }

  // 检查并更新营业状态 - 仅提示，由玩家手动点击营业按钮
  const 首登完成 = 数据交互.读取本地存储('isFirstLoginDone') === true;
  if (首登完成 && globalThis.当前幸福指数 > 0 && !appState.getIsBusinessOpen()) {
    console.log('幸福指数已满足条件，请点击营业按钮开始营业');
    wx.showToast({
      title: '幸福指数已满足，请点击营业按钮开始营业',
      icon: 'none',
      duration: 2000
    });
  }
  globalThis.幸福指数坐标 = { x: 40, y: 105 };

  // 清空菜板
  菜板数据.清空菜板();
  console.log('菜板已清空');

  // 重置切菜得分和开煮得分
  okData.setScore(0);
  okData.setCookingScore(0);
  切菜数据.重置切菜数据();
  // 清除本地存储中的切菜得分
  wx.removeStorageSync('切菜得分');
  console.log('切菜数据已重置，本地存储中的切菜得分已清除');

  // 重置开煮游戏状态
  globalThis.开煮游戏已结束 = false;
  console.log('开煮游戏状态已重置');

  // 重置通过返回按钮标志
  globalThis.通过返回按钮结束切菜游戏 = false;
  console.log('返回按钮标志已重置');

  // 更新待制菜品状态并设置显示菜品图片
  if (匹配结果.匹配类型 === 'direct') {
    待制数据模块.完成当前菜品();
  }
  // 设置显示菜品图片（无论是否首登完成都显示）
  globalThis.当前显示的菜品 = 匹配结果.菜品.名称;
  globalThis.当前显示的匹配类型 = 匹配结果.匹配类型;
  globalThis.当前显示的是垃圾图片 = false;
  console.log('设置显示菜品图片:', 匹配结果.菜品.名称, '匹配类型:', 匹配结果.匹配类型);
  globalThis.需要重新渲染 = true;

  // 延迟重置菜品图片，让用户看到完成效果
  setTimeout(() => {
    重置菜品图片显示();
    console.log('延迟重置菜品图片显示');
  }, 3000); // 3秒后重置

  // 清空菜板（直接调用，增加冗余度）
  菜板数据.清空菜板();
  console.log('匹配成功后已直接清空菜板');

  // 立即清除菜板区域画布并强制重绘
    重绘菜板();

  // 清除菜板提示 - 确保在完成后清除
  清除菜板提示('完成菜品后');
}

// 处理匹配失败的公共函数
function 处理匹配失败(选项 = {}) {
  wx.showModal({
    title: '制作失败',
    content: '什么东西！毫无幸福可言，重整',
    showCancel: false,
    success: () => {
      // 清空菜板
      菜板数据.清空菜板();
      console.log('菜板已清空');

      // 重置切菜得分和数据
      okData.setScore(0);
      切菜数据.重置切菜数据();

      // 执行额外操作（如果提供）
      if (typeof 选项.额外操作 === 'function') {
        选项.额外操作();
      }

      // 默认清除菜板提示和重绘
      清除菜板提示(选项.提示信息 || '匹配失败后');
      重绘菜板();
    }
  });
}

// 原始处理匹配失败的函数（保留以兼容现有调用）
function 处理匹配失败_原始() {
  处理匹配失败({
    额外操作: () => {
      // 强制立即重绘菜板 - 直接调用绘制函数
      if (typeof globalThis.ctx !== 'undefined' && typeof globalThis.canvas !== 'undefined') {
        // 先清除菜板区域
        const 菜板X = globalThis.canvas.width * 菜板数据.菜板坐标.x;
        const 菜板Y = globalThis.canvas.height * 菜板数据.菜板坐标.y;
        const 菜板宽度 = globalThis.canvas.width * 菜板数据.菜板坐标.width;
        const 菜板高度 = globalThis.canvas.height * 菜板数据.菜板坐标.height;
        globalThis.ctx.clearRect(菜板X, 菜板Y, 菜板宽度, 菜板高度);
        console.log('已直接清除菜板区域');
      }

      // 重置开煮得分
      okData.setCookingScore(0);

      // 清除本地存储中的切菜得分
      wx.removeStorageSync('切菜得分');
      console.log('切菜数据已重置，本地存储中的切菜得分已清除');

      // 重置返回按钮标志
      globalThis.通过返回按钮结束切菜游戏 = false;

      // 重置菜品图片显示
      重置菜品图片显示();
      console.log('匹配失败后重置菜品图片显示');
    }
  });
}

// 重置OK按钮状态

// 公共函数：重绘菜板
function 重绘菜板() {
  if (globalThis.ctx && globalThis.canvas) {
    const 菜板区域 = 菜板数据.菜板坐标;
    const x = globalThis.canvas.width * 菜板区域.x;
    const y = globalThis.canvas.height * 菜板区域.y;
    const width = globalThis.canvas.width * 菜板区域.width;
    const height = globalThis.canvas.height * 菜板区域.height;
    globalThis.ctx.clearRect(x, y, width, height);

    if (菜板逻辑 && typeof 菜板逻辑.绘制菜板 === 'function') {
      菜板逻辑.绘制菜板(globalThis.ctx, globalThis.canvas);
      console.log('已强制重绘菜板');
    }
  }
}

// 公共函数：清除菜板提示
function 清除菜板提示(场景描述 = '') {
  if (菜板逻辑 && typeof 菜板逻辑.清除提示 === 'function') {
    菜板逻辑.清除提示();
    console.log(`${场景描述}已调用清除菜板提示`);
  } else {
    console.error('无法清除菜板提示: 菜板逻辑或清除提示函数未定义');
  }
}

function 重置OK按钮状态() {
  okData.reset();
  okData.setVisible(false);
  okData.setEnabled(false);
  
  // 重置菜品图片显示
  重置菜品图片显示();
  console.log('重置OK按钮状态时也重置菜品图片显示');
  
  globalThis.需要重新渲染 = true;
}

// 处理烹饪完成事件 - 设置得分并显示完成按钮，等待用户点击后处理
function handleCookingComplete(开煮得分) {
  console.log('处理烹饪完成事件，开煮得分:', 开煮得分);
  // 设置开煮得分
  okData.setCookingScore(开煮得分);

  // 清除切菜完成定时器
  清除切菜完成定时器();

  // 显示完成按钮
  const gameUI = require('../../code/game/gameann.js');
  gameUI.btnConfig['完成'].visible = true;
  gameUI.btnConfig['完成'].enabled = true;
  console.log('已显示完成按钮，等待用户点击');

  // 标记开煮游戏已结束
  globalThis.开煮游戏已结束 = true;

  // 获取匹配结果并显示菜品图片
  const 匹配结果 = 检查食材匹配();
  console.log('开煮游戏结束，检查食材匹配结果:', 匹配结果);
  if (匹配结果 && 匹配结果.匹配成功) {
    console.log('开煮游戏结束，匹配成功，显示菜品图片:', 匹配结果.菜品.名称);
    显示菜品图片(匹配结果.菜品.名称, 匹配结果.匹配类型);
  } else {
    // 如果菜板没有食材，尝试使用待制菜品显示图片
    console.log('开煮游戏结束，匹配失败，尝试使用待制菜品显示图片');
    const 待制数据模块 = require('../sub-daizhi/daizdata.js');
    const 当前待制菜品 = 待制数据模块.获取当前待制菜品();
    if (当前待制菜品) {
      console.log('开煮游戏结束，使用待制菜品显示图片:', 当前待制菜品.名称);
      显示菜品图片(当前待制菜品.名称, 'direct');
    } else {
      console.log('开煮游戏结束，没有待制菜品，无法显示图片');
    }
  }

  // 重新渲染界面
  globalThis.需要重新渲染 = true;
}

// 处理OK按钮点击事件
function handleOKButtonClick() {
  if (!okData.isEnabled() || !okData.isVisible()) return;

  // 清除切菜完成定时器
  清除切菜完成定时器();

  // 获取当前待制菜品
  const 待制数据模块 = require('../sub-daizhi/daizdata.js');
  const 当前待制菜品 = 待制数据模块.获取当前待制菜品();
  const 切菜得分 = okData.getScore();
  const 开煮得分 = okData.getCookingScore(); // 从okData获取开煮得分
  console.log('点击完成按钮，切菜得分:', 切菜得分, '开煮得分:', 开煮得分, '当前待制菜品:', 当前待制菜品);

  // 如果有待制菜品，直接匹配成功
  if (当前待制菜品) {
    const 匹配结果 = { 匹配成功: true, 菜品: 当前待制菜品, 匹配类型: 'direct' };
    console.log('点击完成按钮，直接匹配待制菜品成功:', 当前待制菜品.名称);
    处理匹配成功(匹配结果, 切菜得分, 开煮得分);
  } else {
    console.log('点击完成按钮，没有待制菜品，匹配失败');
    处理匹配失败_原始();
  }

  // 重置OK按钮状态
  重置OK按钮状态();
}

// 检查食材是否匹配菜品
function 检查食材匹配() {
  // 直接从数据模块获取当前待制菜品
  const 待制数据模块 = require('../sub-daizhi/daizdata.js');
  const 当前待制菜品 = 待制数据模块.获取当前待制菜品();
  // 获取菜板上的食材（标准化名称）
  const 菜板食材集合 = new Set();
  菜板数据.菜板材料.forEach(item => {
    // 标准化菜板食材名称（去除空格、转为小写）
    const 标准化名称 = item.名称.replace(/\s+/g, '').toLowerCase();
    菜板食材集合.add(标准化名称);
  });
  // 获取所有已解锁菜品
  const 已解锁菜品 = require('../sub-dish-core/cpmjsjk.js').获取已解锁菜品();

  // 路线1：匹配待制菜品
  if (当前待制菜品) {
    const 菜品食材 = 当前待制菜品.食材 || [];
    // 检查所有食材是否存在
    let 所有食材都存在 = true;
    for (const 食材 of 菜品食材) {
      // 标准化菜品食材名称（去除空格、转为小写）
      const 标准化食材 = 食材.replace(/\s+/g, '').toLowerCase();
      if (!菜板食材集合.has(标准化食材)) {
        所有食材都存在 = false;
        break;
      }
    }

    if (所有食材都存在) {
      return { 匹配成功: true, 菜品: 当前待制菜品, 匹配类型: 'direct' };
    }
  }

  // 路线2：匹配其他已解锁菜品
  for (const 菜品 of 已解锁菜品) {
    // 跳过当前待制菜品（如果有）
    if (当前待制菜品 && 菜品.名称 === 当前待制菜品.名称) continue;

    const 菜品食材 = 菜品.食材 || [];

    // 检查所有食材是否存在
    let 所有食材都存在 = true;
    for (const 食材 of 菜品食材) {
      // 标准化菜品食材名称（去除空格、转为小写）
      const 标准化食材 = 食材.replace(/\s+/g, '').toLowerCase();
      if (!菜板食材集合.has(标准化食材)) {
        所有食材都存在 = false;
        break;
      }
    }

    if (所有食材都存在) {
      return { 匹配成功: true, 菜品: 菜品, 匹配类型: 'other' };
    }
  }

  // 路线3：不匹配任何菜品
  return { 匹配成功: false, 原因: '食材不匹配任何已解锁菜品' };
}

// 计算幸福指数
function 计算幸福指数(菜品, 切菜得分) {
  // 基础幸福指数 + 切菜得分的一部分
  const 基础指数 = 菜品.基础幸福指数 || 10;
  const 得分贡献 = Math.floor(切菜得分 / 10);
  return 基础指数 + 得分贡献;
}

// 启动开煮游戏
function 启动开煮游戏() {
  // 设置游戏状态为开煮中
  appState.setGameState('kaizhu');
  // 初始化开煮游戏
  开煮逻辑.初始化(canvas, ctx, function() {
    // 开煮游戏初始化回调
  });
}

// 显示菜品图片
function 显示菜品图片(菜品名称, 匹配类型) {
  // 设置显示状态
  okData.setVisible(true);
  okData.setEnabled(true);
  globalThis.当前显示的菜品 = 菜品名称;
  globalThis.当前显示的匹配类型 = 匹配类型;
  globalThis.当前显示的是垃圾图片 = false;
  globalThis.需要重新渲染 = true;
}

// 重置菜品图片显示
function 重置菜品图片显示() {
  globalThis.当前显示的菜品 = null;
  globalThis.当前显示的匹配类型 = null;
  globalThis.当前显示的是垃圾图片 = false;
  console.log('重置菜品图片显示');
  globalThis.需要重新渲染 = true;
}

// 检查今日是否已获取幸福指数
function 已获取今日幸福指数() {
  const today = new Date().toDateString();
  const lastDate = 数据交互.读取本地存储('lastHappinessDate') || '';
  return today === lastDate;
}

// 记录今日已获取幸福指数
function 记录今日已获取幸福指数() {
  const today = new Date().toDateString();
  数据交互.写入本地存储('lastHappinessDate', today);
}

// 同步幸福指数到全局变量
function 同步幸福指数() {
  globalThis.当前幸福指数 = 数据交互.读取本地存储('幸福指数') || 0;
  console.log('同步幸福指数:', globalThis.当前幸福指数);
}

// 处理营业按钮点击时的幸福指数计算
function handleBusinessOpen() {
  console.log('处理营业按钮点击，计算幸福指数');
  // 检查是否已经计算过幸福指数
  if (已获取今日幸福指数()) {
    // 今日已获取过幸福指数，从本地存储读取当前值
    globalThis.当前幸福指数 = 数据交互.读取本地存储('幸福指数') || 0;
    wx.showToast({
      title: `今日已获取过幸福指数，当前幸福指数: ${globalThis.当前幸福指数}`,
      icon: 'none',
      duration: 2000
    });
    return;
  }

  // 获取开煮得分和切菜得分
  const 开煮得分 = 数据交互.读取本地存储('开煮得分') || 0;
  const 切菜得分 = okData.getScore() || 0;
  console.log('切菜得分:', 切菜得分, '开煮得分:', 开煮得分);

  // 检查食材匹配
  const 匹配结果 = 检查食材匹配();
  console.log('匹配结果:', 匹配结果);

  if (匹配结果 && 匹配结果.匹配成功) {
    // 计算幸福指数
    let 幸福指数;
    if (匹配结果.匹配类型 === 'direct') {
      // 路线1：匹配待制菜品
      幸福指数 = Math.round((切菜得分 + 开煮得分) / 4);
    } else {
      // 路线2：匹配其他菜品
      const 随机值 = Math.floor(Math.random() * 31) - 20; // -20 到 10
      幸福指数 = Math.round((切菜得分 + 开煮得分) / 4) + 随机值;
    }

    // 更新幸福指数
    数据交互.更新幸福指数(幸福指数);
    记录今日已获取幸福指数();
    globalThis.当前幸福指数 = 幸福指数;

    const 提示文本 = `完成菜品：${匹配结果.菜品.名称}！幸福指数+${幸福指数}`;
    wx.showToast({
      title: 提示文本,
      icon: 'none',
      duration: 2000
    });

    // 设置显示菜品图片
    globalThis.当前显示的菜品 = 匹配结果.菜品.名称;
    globalThis.当前显示的匹配类型 = 匹配结果.匹配类型;
    globalThis.当前显示的是垃圾图片 = false;
    globalThis.需要重新渲染 = true;

    // 清空菜板
    菜板数据.清空菜板();

    // 重置切菜得分
    okData.setScore(0);
    切菜数据.重置切菜数据();

    // 更新待制菜品状态
    if (匹配结果.匹配类型 === 'direct') {
      待制数据模块.完成当前菜品();
    }
  } else {
    // 使用公共函数处理匹配失败
    处理匹配失败({
      提示信息: 'OK按钮点击失败后',
      额外操作: () => {
        // 这里可以添加特定于OK按钮点击的额外操作
        console.log('OK按钮点击导致制作失败');
      }
    });
  }
}

// 导出方法
module.exports = {
  handleBusinessOpen: handleBusinessOpen,
  init: init,
  handleOKButtonClick: handleOKButtonClick,
  同步幸福指数: 同步幸福指数,
  handleCuttingComplete: handleCuttingComplete,
  handleCookingComplete: handleCookingComplete,
  setVisible: okData.setVisible,
  setEnabled: okData.setEnabled,
  isVisible: okData.isVisible,
  isEnabled: okData.isEnabled,
  setScore: okData.setScore,
  getScore: okData.getScore,
  reset: okData.reset,
  检查食材匹配: 检查食材匹配,
  显示菜品图片: 显示菜品图片,
  重置菜品图片显示: 重置菜品图片显示
};
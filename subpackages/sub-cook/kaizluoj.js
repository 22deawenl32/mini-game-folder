// 烹饪游戏逻辑模块
const 烹饪数据 = require('./kaizhudata.js');
const 烹饪渲染 = require('./kaizysxr.js');
// 修复路径：从subpackages/sub-cook到code/game目录需要两级../
const 数据交互 = require('../../code/game/gamedata.js');
const appState = require('../../code/game/appState.js');

// 游戏状态变量
let 游戏进行中 = false;
let 游戏计时器 = null;
let canvas = null;
let ctx = null;
let 完成回调 = null;

// 初始化烹饪游戏
function 初始化(canvasParam, ctxParam, 回调) {
  canvas = canvasParam;
  ctx = ctxParam;
  完成回调 = 回调;

  // 设置游戏状态
  游戏进行中 = true;
  appState.setCurrentGame('kaizhu');
  appState.setIsSubGameActive(true);

  // 初始化烹饪数据
  烹饪数据.初始化烹饪数据(canvas);

  // 开始游戏循环
  开始游戏循环();

  // 添加触摸事件监听
  function handleTouchStart(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const x = touch.clientX;
    const y = touch.clientY;

    处理触摸(x, y);
  }

  function handleTouchEnd(e) {
    e.preventDefault();
  }

  canvas.addEventListener('touchstart', handleTouchStart);
  canvas.addEventListener('touchend', handleTouchEnd);

  // 存储事件处理函数引用，以便后续移除
  globalThis.kaizhuTouchHandlers = {
    handleTouchStart,
    handleTouchEnd
  };
}

// 开始游戏循环 - 添加性能控制
function 开始游戏循环() {
  // 目标帧率 (FPS)
  const TARGET_FPS = 60;
  const TARGET_MS_PER_FRAME = 1000 / TARGET_FPS;
  let 上次时间 = Date.now();
  let 累积时间 = 0;

  function 游戏循环() {
    const 当前时间 = Date.now();
    const deltaTime = 当前时间 - 上次时间;
    上次时间 = 当前时间;
    累积时间 += deltaTime;

    // 限制帧率，避免过度渲染
    if (累积时间 < TARGET_MS_PER_FRAME) {
      if (游戏进行中) {
        游戏计时器 = requestAnimationFrame(游戏循环);
      }
      return;
    }

    // 校正累积时间
    累积时间 -= TARGET_MS_PER_FRAME;

    // 计算弹窗区域（精确到整数像素，减少模糊）
    const popupX = Math.round(canvas.width * 0.5);
    const popupY = Math.round(canvas.height * 0.5);
    const popupWidth = Math.round(canvas.width * 0.8);
    const popupHeight = Math.round(canvas.height * 0.7);
    const popupLeft = Math.round(popupX - popupWidth/2);
    const popupTop = Math.round(popupY - popupHeight/2);

    // 优化渲染流程，减少闪烁

    // 1. 清除弹窗区域（使用整数坐标）
    ctx.clearRect(popupLeft, popupTop, popupWidth, popupHeight);

    // 2. 保存当前状态
    ctx.save();

    // 3. 平移和缩放（使用精确的中心点）
    ctx.translate(popupX, popupY);
    const scale = Math.min(popupWidth / canvas.width, popupHeight / canvas.height) * 0.9;
    ctx.scale(scale, scale);
    ctx.translate(-canvas.width/2, -canvas.height/2);

    // 4. 更新游戏状态
    烹饪数据.更新指针位置();

    // 5. 绘制游戏内容
    烹饪渲染.绘制烹饪游戏(ctx, 烹饪数据.获取烹饪数据(), canvas);

    // 恢复上下文
    ctx.restore();

    // 6. 绘制弹窗边框（在最上层，使用整数坐标）
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.strokeRect(popupLeft, popupTop, popupWidth, popupHeight);

    if (游戏进行中) {
      游戏计时器 = requestAnimationFrame(游戏循环);
    }
  }

  游戏循环();
}

// 处理触摸事件 - 添加坐标转换以适配弹窗缩放
function 处理触摸(x, y) {
  // 计算弹窗区域和缩放比例
  const popupX = canvas.width * 0.5;
  const popupY = canvas.height * 0.5;
  const popupWidth = canvas.width * 0.8;
  const popupHeight = canvas.height * 0.7;
  const scale = Math.min(popupWidth / canvas.width, popupHeight / canvas.height) * 0.9;

  // 将屏幕坐标转换为游戏内部坐标
  const gameX = (x - popupX) / scale + canvas.width/2;
  const gameY = (y - popupY) / scale + canvas.height/2;

  const 数据 = 烹饪数据.获取烹饪数据();

  // 检查是否点击了底部按钮（使用转换后的坐标）
  if (烹饪渲染.检测按钮点击(gameX, gameY, 数据, canvas)) {
    // 进入下一阶段
    烹饪数据.进入下一阶段();
    return;
  }

  // 检查是否点击了结果面板的确认按钮（使用转换后的坐标）
  if (数据.游戏状态 === 'finished' && 烹饪渲染.检测确认按钮点击(gameX, gameY, canvas)) {
    // 结束游戏
    结束游戏();
    return;
  }
}

// 结束游戏
function 结束游戏() {
  游戏进行中 = false;
  globalThis.开煮游戏已结束 = true;
  appState.setCurrentGame('none');
  appState.setIsSubGameActive(false);

  // 清除计时器
  if (游戏计时器) {
    cancelAnimationFrame(游戏计时器);
    游戏计时器 = null;
  }

  // 移除触摸事件监听器
  if (globalThis.kaizhuTouchHandlers) {
    canvas.removeEventListener('touchstart', globalThis.kaizhuTouchHandlers.handleTouchStart);
    canvas.removeEventListener('touchend', globalThis.kaizhuTouchHandlers.handleTouchEnd);
    globalThis.kaizhuTouchHandlers = null;
  }

  // 获取游戏得分
  const 游戏数据 = 烹饪数据.获取烹饪数据();
  const 开煮得分 = 游戏数据.finalScore || 游戏数据.总得分 || 0;
  console.log('开煮游戏结束，得分:', 开煮得分);

  // 存储开煮得分
  // 修复路径：从subpackages/sub-cook到code/game目录需要两级../
  const 数据交互 = require('../../code/game/gamedata.js');
  数据交互.写入本地存储('开煮得分', 开煮得分);
  
  // 通知OK逻辑模块烹饪已完成并传递得分
  // 修复路径：从subpackages/sub-cook到subpackages/sub-ok目录需要一级../
  let okLogic = require('../sub-ok/okluoj.js');
  if (okLogic && typeof okLogic.handleCookingComplete === 'function') {
    okLogic.handleCookingComplete(开煮得分);
    console.log('已通知OK逻辑模块烹饪完成，得分:', 开煮得分);
  } else {
    console.error('无法通知OK逻辑模块: 模块或函数未定义');
  }

  // 标记游戏已开始
  appState.setGameStarted(true);

  // 开煮游戏结束后，存储得分但不立即处理
// 等待用户点击营业按钮后再处理
// 开煮游戏结束后，显示完成按钮
  // 修复路径：从subpackages/sub-cook到code/game目录需要两级../
  const gameUI = require('../../code/game/gameann.js');
  gameUI.btnConfig['完成'].visible = true;
  gameUI.btnConfig['完成'].enabled = true;
  console.log('开煮游戏结束，得分已存储，请点击完成按钮继续');
  // 获取匹配结果并显示菜品图片
  // 修复路径：从subpackages/sub-cook到subpackages/sub-ok目录需要一级../
  okLogic = require('../sub-ok/okluoj.js');
  const 匹配结果 = okLogic.检查食材匹配();
  if (匹配结果 && 匹配结果.匹配成功) {
    console.log('开煮游戏结束，匹配成功，显示菜品图片:', 匹配结果.菜品.名称);
    okLogic.显示菜品图片(匹配结果.菜品.名称, 匹配结果.匹配类型);
  } else {
    console.log('开煮游戏结束，匹配失败或未找到匹配结果');
  }
  // 重置烹饪数据
  烹饪数据.重置烹饪数据();
  globalThis.需要重新渲染 = true;
  // 确保完成按钮保持启用状态
  gameUI.btnConfig['完成'].enabled = true;

  // 调用完成回调
  if (完成回调) {
    完成回调();
  }
}

// 暂停游戏
function 暂停游戏() {
  游戏进行中 = false;
  if (游戏计时器) {
    cancelAnimationFrame(游戏计时器);
    游戏计时器 = null;
  }
}

// 恢复游戏
function 恢复游戏() {
  if (!游戏进行中) {
    游戏进行中 = true;
    开始游戏循环();
  }
}

module.exports = {
  初始化,
  暂停游戏,
  恢复游戏,
  结束游戏
};
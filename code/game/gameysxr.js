const 数据交互 = require('./gamedata.js');
const 按钮系统 = require('./gameann.js');
const appState = require('./appState.js'); // 引入状态管理
// 统一使用数据交互模块
const canvas = wx.createCanvas();
const ctx = canvas.getContext('2d');
// 添加调试日志
console.log('按钮系统模块内容:', 按钮系统);
// 注释：isBusinessOpen属性不存在，已移除相关代码

// 绘制静态背景（仅渲染背景图，含待制圆框）
function 绘制静态背景(ctx, canvas) {
  // 从全局对象获取已加载的背景图
  const 背景图 = globalThis.已加载图片?.bg;
  if (背景图) {
    ctx.drawImage(背景图, 0, 0, canvas.width, canvas.height);
  } else {
    // 背景图未加载时显示灰色背景
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    console.log('背景图未加载完成，使用灰色背景替代');
  }
}

// 绘制店铺信息（名称、等级、金钱）
function 绘制店铺信息(ctx, canvas) {
  const 餐馆等级 = 数据交互.读取本地存储('餐馆等级') || 1;
  const 金钱 = 数据交互.读取本地存储('金钱') || 1000;
  const 店铺名称 = 数据交互.读取本地存储('店铺名称') || '走鬼档';

  ctx.font = 'bold 24px Arial';
  ctx.fillStyle = '#333333';
  ctx.fillText(店铺名称, 30, 50);
  
  ctx.font = 'bold 20px Arial';
  ctx.fillText(`等级: ${餐馆等级}`, 30, 85);
  ctx.fillText(`金钱: ${金钱}¥`, 280, 115);
}





// 绘制幸福指数（使用全局坐标）
function 绘制幸福指数(ctx) {
  if (globalThis.当前幸福指数 !== undefined && globalThis.幸福指数坐标) {
    const { x, y } = globalThis.幸福指数坐标;
    ctx.font = 'bold 16px Arial';
    ctx.fillStyle = '#ff4d4f';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`幸福指数: ${globalThis.当前幸福指数}`, x, y);
    return true;
  }
  return false;
}

// 绘制营业状态
function 绘制营业状态(ctx, canvas) {
  const 幸福指数 = 数据交互.读取本地存储('幸福指数') || 0;
  const isOpen = appState.getIsBusinessOpen(); // 从状态模块获取
  
  // 只有幸福指数大于0时才显示营业状态
  if (幸福指数 > 0) {
    ctx.font = 'bold 18px Arial';
    ctx.fillStyle = isOpen ? '#4CAF50' : '#F44336';
    
    const text = isOpen ? '正在营业' : '休息中';
    const textWidth = ctx.measureText(text).width;
    
    ctx.fillRect(canvas.width - textWidth - 40, 30, textWidth + 20, 30);
    ctx.fillStyle = 'white';
    ctx.fillText(text, canvas.width - textWidth - 30, 50);
  }
}
// 引入dao模块
// 参考射击游戏分包加载成功的方法
console.log('开始加载sub-cook分包...');

// 显式加载sub-cook分包
wx.loadSubpackage({
  name: 'sub-cook', // 对应game.json中的分包名称
  success: (res) => {
    console.log('sub-cook分包加载成功:', res);
    try {
      // 分包加载成功后，从code/game/目录向上两级到根目录，再进入分包目录
      console.log('尝试引用daoysxr模块...');
      // 修复路径：从code/game/向上两级到根目录，再进入subpackages
      const daoysxr = require('../../subpackages/sub-cook/daoysxr.js');
      console.log('daoysxr模块引用成功:', Object.keys(daoysxr));
      // 将daoysxr存储在全局对象中，以便其他函数访问
      globalThis.daoysxr = daoysxr;
    } catch (err) {
      console.error('引用daoysxr模块失败:', err);
    }
  },
  fail: (err) => {
    console.error('sub-cook分包加载失败:', err);
  }
});

// 绘制主界面切菜得分
function 绘制主界面切菜得分(ctx, canvas) {
  try {
    // 检查全局对象中是否存在daoysxr模块
    if (globalThis.daoysxr) {
      // 调用dao模块中的绘制切菜得分函数
      globalThis.daoysxr.绘制主界面切菜得分(ctx, canvas);
    } else {
      console.warn('daoysxr模块尚未加载完成，无法绘制切菜得分');
    }
  } catch (error) {
    console.error('调用dao模块绘制切菜得分时出错:', error);
  }
}

// 导出画布和上下文（供其他模块使用）
function getCtx() {
  return ctx;
}

function getCanvas() {
  return canvas;
}

module.exports = {
  绘制静态背景,
  绘制店铺信息,
  绘制营业状态,
  绘制主界面切菜得分,
  绘制幸福指数,
  getCtx,
  getCanvas
};
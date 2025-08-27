// code/game/gameluoj.js
const canvas = wx.createCanvas(); 
const ctx = canvas.getContext('2d'); 
const 按钮系统 = require('./gameann.js'); 
// 引入分包加载管理器
const subpackageLoader = require('../common/subpackageLoader.js');

// 声明模块变量
let cpmj逻辑;
let 待制逻辑;
let 待制数据;
let 待制渲染;
let 营业逻辑;
let 待制坐标;
let 材料库绘制;
let 烹饪数据;
let 客人逻辑;
let 烹饪渲染;
let okButtonLogic;

// 加载相关分包
subpackageLoader.loadSubpackages(['sub-dish-core', 'sub-daizhi', 'sub-clk', 'sub-cook', 'sub-ok', 'sub-keren', 'sub-caiban'], () => {
  // 加载分包成功后再引用模块
  cpmj逻辑 = require('../../subpackages/sub-dish-core/cpmjluoj.js');
  待制逻辑 = require('../../subpackages/sub-daizhi/daizluoj.js');
  待制数据 = require('../../subpackages/sub-daizhi/daizdata.js');
  待制渲染 = require('../../subpackages/sub-daizhi/daizysxr.js');
  // 引入客人逻辑（从sub-keren分包）
  客人逻辑 = require('../../subpackages/sub-keren/krluoj.js');
  待制坐标 = require('../../subpackages/sub-daizhi/daizzuob.js');
  材料库绘制 = require('../../subpackages/sub-clk/clkysxr.js');
  烹饪数据 = require('../../subpackages/sub-cook/kaizhudata.js');
  烹饪渲染 = require('../../subpackages/sub-cook/kaizysxr.js');
  // 初始化菜板模块
  初始化菜板模块();
  // 引入OK按钮逻辑
  okButtonLogic = require('../../subpackages/sub-ok/okluoj.js');
  // 测试OK按钮模块是否正确加载
  if (typeof okButtonLogic !== 'undefined') {
    console.log('OK按钮模块加载成功');
    // 初始化OK按钮逻辑
    okButtonLogic.init();
  } else {
    console.error('OK按钮模块加载失败');
  }
  console.log('核心分包加载完成，游戏模块已初始化');
  
  // 初始化游戏数据（移到分包加载完成后）
  初始化游戏数据();
});
const 数据交互 = require('./gamedata.js');
const 升级逻辑 = require('../cantingshengji/shengji.js');
const 渲染 = require('./gameysxr.js');
const 招牌逻辑 = require('../zhaop/zpluoj.js');
const 图片加载器 = require('./imageLoader.js'); 
// 修复路径引用问题
const 首登逻辑模块 = require('../common/shoudenLogic.js');

// 全局定时器变量，用于控制切菜完成后的自动跳转
globalThis.切菜完成定时器 = null;

// 触摸事件处理函数引用
let 烹饪游戏触摸处理函数 = null;
// 暴露画布到全局，供子游戏使用
globalThis.gameCanvas = canvas;
globalThis.gameCtx = ctx;
globalThis.主游戏循环ID = null; // 用于暂停/恢复主循环

globalThis.显示菜谱 = false;
globalThis.显示升级提示 = false;
globalThis.显示升级交易 = false;
globalThis.需要重新渲染 = false;
globalThis.显示材料库 = false;

// 延迟导入菜板模块，确保分包已加载
let 菜板数据;
let 菜板逻辑;
function 初始化菜板模块() {
  菜板数据 = require('../../subpackages/sub-caiban/caibandata.js');
  菜板逻辑 = require('../../subpackages/sub-caiban/caibanluoj.js');
}

// 全局函数：添加材料到菜板
globalThis.添加材料到菜板 = function(材料名) {
  菜板数据.放置材料到菜板(材料名);
  console.log(`材料 ${材料名} 已添加到菜板`);
  globalThis.需要重新渲染 = true;
};

// 全局函数：显示提示
globalThis.显示提示 = function(内容) {
  wx.showToast({
    title: 内容,
    icon: 'none',
    duration: 2000
  });
};

// 切菜游戏结束处理函数
globalThis.处理切菜游戏结束 = function(得分) {
  console.log('处理切菜游戏结束，接收到的得分:', 得分);

  
  // 存储切菜得分到全局变量
  globalThis.切菜得分 = 得分;
  console.log('全局切菜得分已设置为:', globalThis.切菜得分);
  
  // 更新切菜数据模块的得分
  try {
    const daodata = require('../../subpackages/sub-cook/daodata.js');
    console.log('daodata模块:', daodata);
    if (typeof daodata.更新切菜得分 === 'function') {
      daodata.更新切菜得分(得分);
      // 验证更新是否成功
      const 更新后的切菜数据 = daodata.获取切菜数据();
      console.log('更新后的切菜数据得分:', 更新后的切菜数据.得分);
    } else {
      console.error('daodata模块中没有更新切菜得分函数');
    }
  } catch (err) {
    console.error('更新切菜数据时出错:', err);
  }
  
  // 通知OK按钮模块切菜完成（仅设置得分，不显示按钮）
  okButtonLogic.handleCuttingComplete(得分);
  
  globalThis.需要重新渲染 = true;
  
  // 清除之前可能存在的定时器
  if (globalThis.切菜完成定时器) {
    clearTimeout(globalThis.切菜完成定时器);
    globalThis.切菜完成定时器 = null;
  }
  
  // 更新主界面得分显示
  console.log(`切菜游戏结束，得分: ${得分}分，请点击开始烹饪按钮启动开煮游戏`);

  // 更新开煮按钮状态
  if (得分 > 0 && typeof globalThis.updateCookButton === 'function') {
    globalThis.updateCookButton(true);
  }
};



// 检查首登
async function 检查首登() {
  const 首次登录标记 = 数据交互.读取本地存储('isFirstLogin');
  if (!首次登录标记) {
    await 首登逻辑模块.首登逻辑();
    await 待制逻辑.初始化自己吃的菜();
    按钮系统.enableYinyeButton();
  } 
  游戏循环();
}

// 预加载关键图片
async function 预加载关键图片() {

  
  // 首先加载所有必要图片
  try {
    await 图片加载器.加载所有图片();

  } catch (error) {

  }

  // 加载客人图片
  await 客人逻辑.预加载客人图片();
  
  // 加载已解锁菜品图片
  const 已解锁菜品 = cpmj逻辑.获取所有菜谱().filter(dish => dish.状态 === "unlocked");

  
  for (const 菜品 of 已解锁菜品) {
    const 加载成功 = await 待制渲染.预加载菜品图片(菜品);

  }
  

  return;
}

// 初始化游戏基础数据
function 初始化游戏数据() {
  // 初始化金钱、等级、店铺名称等
  数据交互.写入本地存储('金钱', 数据交互.读取本地存储('金钱') || 1000);
  数据交互.写入本地存储('店铺等级', 数据交互.读取本地存储('店铺等级') || 1);
  数据交互.写入本地存储('店铺名称', 数据交互.读取本地存储('店铺名称') || '走鬼档');
  数据交互.写入本地存储('幸福指数', 数据交互.读取本地存储('幸福指数') || 0);
  
  // 初始化菜谱系统
  cpmj逻辑.初始化菜谱();

  
  // 初始化按钮系统
  按钮系统.initUI();

  
  // 初始化OK按钮逻辑
  okButtonLogic.init();

}

// 渲染主背景
function 渲染主背景() {
  渲染.绘制静态背景(ctx, canvas);
}

// 渲染待制队列中的菜品到5个圆框
function 渲染已解锁菜品() {
  // 获取待制数据
  const 待制数据 = 数据交互.读取本地存储('daizData') || { currentDish: null, queue: [] };
  const 队列 = Array.isArray(待制数据.queue) ? 待制数据.queue : [];
  
  // 准备要显示的菜品列表
  const 要显示的菜品 = [];
  
  // 添加当前待制菜品（如果有）
  if (待制数据.currentDish) {
    要显示的菜品.push(待制数据.currentDish);
  }
  
  // 添加队列中的菜品
  队列.forEach(菜品 => {
    要显示的菜品.push(菜品);
  });
  
  // 绘制菜品到圆框
  要显示的菜品.forEach((菜品, 索引) => {
    if (索引 < 5) { // 只渲染前5个菜品
      待制渲染.绘制菜品到圆框(ctx, 菜品, canvas, 索引 + 1);
    }
  });
  

}

// 重新渲染（屏幕尺寸变化时）
function 重新渲染() {
  渲染主背景();
  渲染已解锁菜品();
  渲染.绘制店铺信息(ctx, canvas);
  渲染.绘制营业状态(ctx, canvas);
  按钮系统.drawButtons(ctx, canvas);
  招牌逻辑.drawShopName(ctx, canvas);
  
  // 绘制当前显示的菜品图片
  if (globalThis.当前显示的菜品 && !globalThis.当前显示的是垃圾图片) {
    // 已修复OK按钮模块路径
    const okButtonLogic = require('../../subpackages/sub-ok/okluoj.js');
    okButtonLogic.显示菜品图片(globalThis.当前显示的菜品, globalThis.当前显示的匹配类型);
  }
}

// 处理烹饪游戏触摸事件
function 处理烹饪游戏触摸(x, y) {
  // 将屏幕坐标转换为游戏内部坐标
  const gameX = x;
  const gameY = y;

  const 数据 = 烹饪数据.获取烹饪数据();

  // 检查是否点击了底部按钮
  if (烹饪渲染 && 烹饪渲染.检测按钮点击(gameX, gameY, 数据, canvas)) {
    // 进入下一阶段
    烹饪数据.进入下一阶段();
    return true;
  }

  // 检查是否点击了结果面板的确认按钮
  if (数据.游戏状态 === 'finished' && 烹饪渲染 && 烹饪渲染.检测确认按钮点击(gameX, gameY, canvas)) {
    // 结束游戏
    globalThis.显示烹饪游戏 = false;
    globalThis.需要重新渲染 = true;
    烹饪游戏触摸处理函数 = null;
    
    // 烹饪游戏完成，但不立即隐藏切菜得分

    
    return true;
  }

  return false;
}

// 游戏主循环
function 游戏循环() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
    
  // 绘制基础元素
  渲染.绘制静态背景(ctx, canvas);
  渲染.绘制店铺信息(ctx, canvas);
  招牌逻辑.drawShopName(ctx, canvas);
  
  // 先绘制幸福指数
  const 幸福指数已显示 = 渲染.绘制幸福指数(ctx);
  // 只有当幸福指数大于0时才绘制营业状态
  if (幸福指数已显示) {
    渲染.绘制营业状态(ctx, canvas);
  }
  
  // 确保菜板总是被最新数据渲染
  菜板逻辑.绘制菜板(ctx, canvas);
  
  // 仅在非开煮游戏状态下绘制按钮
  if (!globalThis.显示烹饪游戏) {
    // 绘制按钮（放在菜板上面）
    按钮系统.drawButtons(ctx, canvas);
  }
  
  // 幸福指数绘制已移至gameysxr.js统一处理
  
  // 更新待制数据
  const 待制数据 = 数据交互.读取本地存储('daizData') || {};
  const 首登完成 = 数据交互.读取本地存储('isFirstLoginDone');
  const 营业中 = 按钮系统.isBusinessOpen();

  // 确保全局变量存在
  if (!globalThis.待制数据初始化时间) {
    globalThis.待制数据初始化时间 = 0;
  }
  const 当前时间 = Date.now();

  // 只有在营业状态下且没有待制菜品时才初始化，且确保每秒最多初始化一次
  if (!待制数据.currentDish && 营业中 && 首登完成 && 当前时间 - globalThis.待制数据初始化时间 > 1000) {

    待制逻辑.安全初始化待制数据();
    globalThis.待制数据初始化时间 = 当前时间;
  } else if (!待制数据.currentDish && !首登完成) {

  }
  
  // 待制板更新 - 使用立即执行的async函数包装异步调用
  (async () => {
    try {
      await 待制逻辑.每帧更新(ctx, canvas);
    } catch (err) {
      console.error('待制逻辑更新出错:', err);
    }
  })();
  
  // 只有在没有打开弹窗时才渲染已解锁菜品
  if (!globalThis.显示菜谱 && !globalThis.显示材料库 && !globalThis.显示升级提示 && !globalThis.显示升级交易) {
    渲染已解锁菜品();
  }
  
  // 营业逻辑
  const isFirstLogin = 数据交互.读取本地存储('isFirstLogin') === true;
  const isFirstLoginDone = 数据交互.读取本地存储('isFirstLoginDone') === true;
  if (按钮系统.isBusinessOpen() && !isFirstLogin && isFirstLoginDone) {
    // 概率生成客人
    if (Math.random() < 0.01) {
      (async () => {
        try {
          const 客人点的菜 = 待制逻辑.客人随机点单();
          if (客人点的菜) {
            await 待制渲染.绘制客人说话气泡(ctx, canvas, 客人点的菜.名称);
          }
        } catch (err) {
          console.error('处理客人逻辑出错:', err);
        }
      })();
    }
    
    // 处理客人动画
    if (营业逻辑.客人进场动画) {
      营业逻辑.客人进场动画(ctx, canvas);
    }
  }
  
  // 仅在非开煮游戏状态下绘制切菜得分
  if (!globalThis.显示烹饪游戏) {
    // 绘制主界面切菜得分（放在弹窗前绘制，确保可见但不遮挡弹窗）
    渲染.绘制主界面切菜得分(ctx, canvas);
  }

  // 处理弹窗（放在最后绘制，确保在最顶层）
  if (globalThis.显示菜谱) {
    cpmj逻辑.绘制菜谱弹窗(ctx, canvas);
  }
  if (globalThis.显示升级提示 || globalThis.显示升级交易) {
    升级逻辑.绘制升级界面(ctx, canvas);
  }
  if (globalThis.显示材料库) {
    材料库绘制.绘制材料库弹窗(ctx, canvas); // 调用材料库渲染模块
  }

  // 绘制烹饪游戏
  if (globalThis.显示烹饪游戏) {
    // 暂停主游戏循环
    暂停主循环();

    // 保留主背景，不清除整个画布
    渲染主背景();
    渲染.绘制店铺信息(ctx, canvas);
    招牌逻辑.drawShopName(ctx, canvas);
    渲染.绘制营业状态(ctx, canvas);

    // 更新指针位置
    烹饪数据.更新指针位置();

    // 获取烹饪游戏数据
    const 数据 = 烹饪数据.获取烹饪数据();

    // 调用统一的绘制函数
    if (烹饪渲染) {
      烹饪渲染.绘制烹饪游戏(ctx, 数据, canvas);
    } else {
      console.log('烹饪渲染模块尚未加载完成');
    }

    // 设置触摸处理函数
    烹饪游戏触摸处理函数 = 处理烹饪游戏触摸;
  } else if (烹饪游戏触摸处理函数) {
    // 如果不显示烹饪游戏但触摸处理函数存在，清除它
    烹饪游戏触摸处理函数 = null;
    // 恢复主游戏循环
    恢复主循环();
  }
  // 继续下一帧
  globalThis.主游戏循环ID = requestAnimationFrame(游戏循环);
}
// 新增：暂停主游戏循环
function 暂停主循环() {
  if (globalThis.主游戏循环ID) {
    cancelAnimationFrame(globalThis.主游戏循环ID);
  }
}

// 新增：恢复主游戏循环
function 恢复主循环() {
  游戏循环();
}
// 绑定触摸事件
function 绑定触摸事件() {
  wx.onTouchStart((e) => {
    const x = e.touches[0].clientX;
    const y = e.touches[0].clientY;
    
    // 如果烹饪游戏正在显示，只处理其触摸事件
    if (globalThis.显示烹饪游戏 && 烹饪游戏触摸处理函数) {
      烹饪游戏触摸处理函数(x, y);
      return;
    }
    
    if (globalThis.显示材料库) {
      // 使用材料库模块的点击处理函数
      if (材料库绘制.处理材料库点击(x, y)) {
        return;
      }
    }
    // 处理菜谱弹窗触摸
    if (globalThis.显示菜谱) {
      cpmj逻辑.处理菜谱触摸(ctx, canvas, x, y);
      return;
    }
    
    // 处理OK按钮点击
    if (globalThis.okButtonArea && globalThis.需要显示得分) {
      const { x: btnX, y: btnY, width, height } = globalThis.okButtonArea;
      if (x >= btnX && x <= btnX + width && y >= btnY && y <= btnY + height) {
        
        // 隐藏得分和OK按钮
        globalThis.需要显示得分 = false;
        globalThis.okButtonArea = null;
        globalThis.需要重新渲染 = true;
        
        // 调用OK按钮逻辑处理点击事件
        okButtonLogic.handleOKButtonClick();
      }
    }
    
    // 处理按钮点击
    按钮系统.handleTouch(x, y, canvas);
  });
}

// 游戏初始化入口
async function 初始化游戏() {
  try {
    console.log('开始初始化游戏...');
    
    // 预加载图片
    await 预加载关键图片();
  
    
    // 监听屏幕尺寸变化
    wx.onWindowResize(() => {
      globalThis.需要重新渲染 = true;
    });
    
    // 检查首登状态
  
    await 检查首登();
    
    // 绑定触摸事件
    绑定触摸事件();
    
    console.log('游戏初始化成功');
    return true;
  } catch (err) {
    console.error('游戏初始化失败:', err);
    
    // 检测access_token过期错误
    const isAccessTokenError = err && 
      ((typeof err === 'string' && 
        (err.includes('access_token expired') || 
         err.includes('42001') || 
         err.includes('webapi_getwxaasyncsecinfo:fail'))) || 
       (err && err.errMsg && 
        (err.errMsg.includes('access_token expired') || 
         err.errMsg.includes('42001') || 
         err.errMsg.includes('webapi_getwxaasyncsecinfo:fail'))));
    
    if (isAccessTokenError) {
      console.warn('初始化过程中检测到access_token过期错误');
      // 立即尝试重新初始化
      try {
        console.log('尝试立即重新初始化游戏...');
        return 重新初始化游戏();
      } catch (retryErr) {
        console.error('重新初始化也失败了:', retryErr);
      }
    }
    
    // 如果初始化失败，尝试降级模式
    try {
      console.log('尝试使用降级模式初始化游戏...');
      初始化游戏降级模式();
      return false;
    } catch (degradeErr) {
      console.error('降级模式初始化也失败了:', degradeErr);
    }
    
    return false;
  }
}

// 重新初始化游戏 - 用于处理access_token过期等错误情况
function 重新初始化游戏() {
  console.log('开始重新初始化游戏...');
  
  // 清理现有资源
  try {
    if (globalThis.主游戏循环ID) {
      clearInterval(globalThis.主游戏循环ID);
      globalThis.主游戏循环ID = null;
    }
    if (globalThis.切菜完成定时器) {
      clearTimeout(globalThis.切菜完成定时器);
      globalThis.切菜完成定时器 = null;
    }
    
    // 重置全局状态
    globalThis.显示菜谱 = false;
    globalThis.显示升级提示 = false;
    globalThis.显示升级交易 = false;
    globalThis.需要重新渲染 = true;
    globalThis.显示材料库 = false;
    globalThis.gameState = 'reinitializing';
    
    console.log('清理资源完成，重新加载游戏...');
    
    // 重新初始化游戏（使用立即执行的async函数确保捕获异常）
    (async function() {
      try {
        const result = await 初始化游戏();
        if (result) {
          console.log('重新初始化游戏成功');
          globalThis.gameState = 'running';
        } else {
          console.log('重新初始化游戏未完全成功');
          globalThis.gameState = 'degraded';
        }
      } catch (err) {
        console.error('重新初始化游戏过程中发生错误:', err);
        // 如果重新初始化失败，尝试降级模式
        try {
          初始化游戏降级模式();
          globalThis.gameState = 'degraded';
        } catch (degradeErr) {
          console.error('降级模式初始化也失败了:', degradeErr);
          globalThis.gameState = 'crashed';
        }
      }
    })();
    
    return true;
  } catch (err) {
    console.error('重新初始化游戏过程中发生错误:', err);
    // 如果重新初始化失败，尝试降级模式
    try {
      初始化游戏降级模式();
      globalThis.gameState = 'degraded';
      return false;
    } catch (degradeErr) {
      console.error('降级模式初始化也失败了:', degradeErr);
      globalThis.gameState = 'crashed';
      return false;
    }
  }
}

// 初始化游戏降级模式 - 当正常初始化失败时使用的简化版本
function 初始化游戏降级模式() {
  console.log('启用游戏降级模式...');
  
  try {
    // 清理现有资源
    if (globalThis.主游戏循环ID) {
      clearInterval(globalThis.主游戏循环ID);
      globalThis.主游戏循环ID = null;
    }
    
    // 确保canvas和ctx存在
    if (!globalThis.canvas) {
      console.error('canvas不存在，无法显示降级模式界面');
      return;
    }
    
    const canvas = globalThis.canvas;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      console.error('无法获取canvas上下文，无法显示降级模式界面');
      return;
    }
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 显示降级模式界面
    ctx.fillStyle = '#f8f8f8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#333';
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏正在以简化模式运行', canvas.width / 2, canvas.height / 2 - 30);
    ctx.fillText('请稍后再试或重新进入游戏', canvas.width / 2, canvas.height / 2);
    ctx.fillText('点击屏幕尝试重新加载', canvas.width / 2, canvas.height / 2 + 30);
    
    // 绑定简单的触摸事件，点击屏幕尝试重新初始化
    canvas.ontouchstart = function(e) {
      const touch = e.touches[0];
      const x = touch.clientX;
      const y = touch.clientY;
      console.log('点击屏幕，尝试重新初始化游戏...');
      重新初始化游戏();
    };
    
    console.log('游戏降级模式初始化完成');
    
  } catch (err) {
    console.error('初始化游戏降级模式失败:', err);
    // 最后的错误提示
    wx.showToast({
      title: '游戏加载失败，请重试',
      icon: 'none',
      duration: 3000
    });
  }
}

// 导出初始化函数供外部调用
module.exports = {
  初始化游戏,
  重新初始化游戏,
  初始化游戏降级模式,
  暂停主循环,
  恢复主循环
};
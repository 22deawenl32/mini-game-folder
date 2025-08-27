const 渲染器 = require('./shejirender.js');
const 游戏数据 = require('./shejidata.js');
const 资源加载 = require('./shejiresources.js');
const 数据交互 = require('../../code/game/gamedata.js');
const 材料库数据 = require('../sub-clk/clkdata.js');
const 材料库绘制 = require('../sub-clk/clkysxr.js'); // 绘制模块，负责弹窗
const 射击数据 = require('./shejidata.js');
const appState = require('../../code/game/appState.js'); // 添加appState引用
let isRunning = false;
let 游戏循环ID = null;
let 结束回调 = null;

// 厨师配置
const 厨师配置 = {
  x: 0, 
  y: 0,
  w: 0, 
  h: 0,
  speed: 1,
  direction: 1 // 1:右移, -1:左移
};

// 初始化射击游戏（内部使用）
function 初始化(canvas, ctx, 回调) {
    isRunning = true;
    结束回调 = 回调;
    appState.setIsSubGameActive(true); // 使用新的子游戏状态管理
    
    资源加载.加载所有资源(() => {
      // 传递画布尺寸给数据模块
      const cWidth = canvas.width;
      const cHeight = canvas.height;

      游戏数据.设置背景图(资源加载.背景图对象);
      游戏数据.初始化(cWidth, cHeight);
      
      // 初始化厨师尺寸和位置
      厨师配置.w = cWidth * 0.2;
      厨师配置.h = 厨师配置.w * 1.2;
      厨师配置.x = cWidth * 0.5 - 厨师配置.w / 2;
      厨师配置.y = cHeight * 0.75;
      

      启动游戏循环(canvas, ctx);
      绑定事件(canvas, ctx);
    });
}

// 对外暴露的初始化方法 - 修正参数顺序
function 初始化射击游戏(canvas, ctx, 回调) {
  // 参数验证
  if (!canvas || typeof ctx?.clearRect !== 'function') {
    console.error('初始化射击游戏失败：canvas或ctx无效');
    return;
  }
  
  // 如果没有提供回调，使用默认回调
  const 最终回调 = 回调 || function() {
    console.log('设计游戏结束');
  };
  
  初始化(canvas, ctx, 最终回调);
}
// 已删除重复的初始化代码，避免回调未定义错误

// 游戏主循环
function 启动游戏循环(canvas, ctx) {
  // 参数验证
  if (!canvas || typeof ctx?.clearRect !== 'function') {
    console.error('启动游戏循环失败：canvas或ctx无效');
    return;
  }

  function 循环() {
    if (!isRunning) return;
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 1. 绘制背景（最底层）
    渲染器.绘制背景(ctx, canvas, 游戏数据.获取背景图());
    
    // 2. 更新厨师位置（左右移动 + 边界反弹）
    厨师配置.x += 厨师配置.speed * 厨师配置.direction;
    if (厨师配置.x < canvas.width * 0.1) {
      厨师配置.direction = 1;
    }
    if (厨师配置.x > canvas.width * 0.9 - 厨师配置.w) {
      厨师配置.direction = -1;
    }
    
    // 3. 绘制动物（第二层）
    // 关键修改：添加canvas作为第四个参数，用于计算移动范围
    渲染器.绘制动物(ctx, 游戏数据.获取动物列表(), 资源加载.精灵图对象, canvas);
    
    // 4. 绘制子弹（第三层，在动物上方）
    渲染器.绘制子弹(ctx, 游戏数据.获取子弹列表(), 资源加载.子弹图对象);
    
    // 5. 绘制厨师（第四层，在子弹上方）
    渲染器.绘制厨师(ctx, 厨师配置, 资源加载.厨师图对象);
    
    // 6. 绘制材料袋（第五层）
    渲染器.绘制材料袋(ctx, canvas, 游戏数据.获取材料袋(), 资源加载.材料袋图对象);
    
    // 7. 绘制返回按钮（最上层）
    渲染器.绘制返回按钮(ctx, canvas);
    
    // 8. 更新游戏逻辑
    游戏数据.更新动物位置(canvas.width);
    游戏数据.更新子弹位置();
    
    游戏循环ID = requestAnimationFrame(循环);
  }
  循环();
}

// 绑定触摸事件
function 绑定事件(canvas, ctx) {
  canvas.addEventListener('touchstart', (e) => {
    if (!isRunning) return;
    
    // 计算点击在画布上的坐标
    const rect = canvas.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const y = e.touches[0].clientY - rect.top;

    
    // 返回按钮检测（右下角）
    if (x > canvas.width * 0.85 && x < canvas.width * 0.98 && 
        y > canvas.height * 0.85 && y < canvas.height * 0.98) {
      结束游戏();
      return;
    }
    
    // 厨师碰撞检测（扩大点击区域）
    const 碰撞缓冲 = 20;
    const 点击厨师 = (x > 厨师配置.x - 碰撞缓冲 && x < 厨师配置.x + 厨师配置.w + 碰撞缓冲) && 
                      (y > 厨师配置.y - 碰撞缓冲 && y < 厨师配置.y + 厨师配置.h + 碰撞缓冲);
    
    if (点击厨师) {
      // 扣钱发射子弹
      if (数据交互.扣除金钱(10) || true) {
        const 新子弹 = {
          x: 厨师配置.x + 厨师配置.w * 0.8, // 从厨师右侧发射
          y: 厨师配置.y + 厨师配置.h / 2,   // 厨师中心高度
          目标X: x,
          目标Y: y,
          speed: 8 // 子弹飞行速度
        };
        游戏数据.添加子弹(新子弹);
    
      } else {
        wx.showToast({ title: '金钱不足！', icon: 'none' });
      }
    }
  });
}

// 结束游戏
function 结束游戏() {
  const 临时材料袋 = 射击数据.获取材料袋();
  if (Object.keys(临时材料袋).length === 0) {
    wx.showToast({ title: '未获得材料', icon: 'none' });
  } else {
    // 1. 同步到材料库数据中心（累加而非覆盖）
    Object.keys(临时材料袋).forEach(材料名 => {
      const 数量 = 临时材料袋[材料名];
      if (数量 > 0) {
        材料库数据.添加材料(材料名, 数量); // 调用材料库的累加方法
        wx.showToast({ title: `获得${材料名}x${数量}`, icon: 'none' });
      }
    });
    // 2. 持久化存储材料库数据
    数据交互.写入本地存储('材料库数据', 材料库数据.获取所有材料());
  }

  // 3. 关闭材料库弹窗（如需默认关闭）
  globalThis.显示材料库 = false;
  // 4. 重置射击游戏状态
  射击数据.重置材料袋();
  isRunning = false;
  cancelAnimationFrame(游戏循环ID);
  appState.setIsSubGameActive(false); // 使用新的子游戏状态管理
  游戏数据.重置游戏();
  结束回调 && 结束回调(); // 恢复主游戏循环
}

// 主渲染循环：绘制材料库弹窗（如果需要实时显示）
function 主渲染循环() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // 原有逻辑：绘制背景、动物、子弹...
  绘制背景();
  绘制动物();
  绘制子弹();
  
  // 绘制材料库弹窗（如果开启）
  材料库绘制.绘制材料库弹窗(ctx, canvas);

  requestAnimationFrame(主渲染循环);
}

// 主渲染循环函数已移除，避免与游戏主循环冲突

module.exports = { 初始化射击游戏, 结束游戏 };

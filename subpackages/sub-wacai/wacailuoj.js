const 游戏数据 = require('./wacaidata.js');
const 渲染器 = require('./wacairender.js');
const 资源加载 = require('./wacairesources.js');
const 数据交互 = require('../../code/game/gamedata.js');
const 材料库数据 = require('../sub-clk/clkdata.js');
const appState = require('../../code/game/appState.js'); // 添加appState引用

let isRunning = false;
let 游戏循环ID = null;
let 结束回调 = null;

// 初始化挖菜游戏（内部使用）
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
      
      启动游戏循环(canvas, ctx);
      绑定事件(canvas, ctx);
    });
}

// 对外暴露的初始化方法
function 初始化挖菜游戏(ctx, canvas) {
  初始化(canvas, ctx, () => {
    console.log('挖菜游戏结束');
  });
}
// 游戏主循环
function 启动游戏循环(canvas, ctx) {
  function 循环() {
    if (!isRunning) return;
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 1. 绘制背景（最底层）
    渲染器.绘制背景(ctx, canvas, 游戏数据.获取背景图());
    
    // 2. 绘制食材（第二层）
    渲染器.绘制食材(ctx, 游戏数据.获取食材列表(), 资源加载.精灵图对象);
    
    // 3. 绘制材料袋（第三层）
    渲染器.绘制材料袋(ctx, canvas, 游戏数据.获取材料袋(), 资源加载.材料袋图对象, 游戏数据.获取钩子());
    
    // 4. 绘制钩子（第四层，覆盖材料袋）
    渲染器.绘制钩子(
      ctx, 
      游戏数据.获取钩子(), 
      资源加载.钩子图对象, 
      游戏数据.获取钩子角度(), 
      游戏数据.获取钩子长度()
    );
    
    // 5. 绘制材料文字（屏幕上方，分两行排列）
    渲染器.绘制材料文字(ctx, canvas, 游戏数据.获取材料袋());
    
    // 6. 绘制返回按钮（最上层）
    渲染器.绘制返回按钮(ctx, canvas);
    
    // 6. 更新游戏逻辑
    游戏数据.更新钩子状态();
    游戏数据.更新食材位置();
    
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
    
    // 释放钩子
    游戏数据.释放钩子();
  });
}

// 结束游戏
function 结束游戏() {
  const 临时材料袋 = 游戏数据.获取材料袋();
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

  // 3. 重置挖菜游戏状态
  游戏数据.重置材料袋();
  isRunning = false;
  cancelAnimationFrame(游戏循环ID);
  appState.setIsSubGameActive(false); // 使用新的子游戏状态管理
  游戏数据.重置游戏();
  结束回调 && 结束回调(); // 恢复主游戏循环
}

// 停止游戏
function stopGame() {
  isRunning = false;
  cancelAnimationFrame(游戏循环ID);
  appState.setIsSubGameActive(false);
  游戏数据.重置游戏();
  console.log('挖菜游戏已停止');
}

module.exports = { 初始化挖菜游戏, stopGame };
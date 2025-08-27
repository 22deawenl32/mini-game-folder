// 刀按钮切菜游戏主逻辑文件
const 切菜数据 = require('./daodata.js');
const 切菜渲染 = require('./daoysxr.js');
// 修复路径：从subpackages/sub-cook到code/game目录只需要两级../
const 主游戏 = require('../../code/game/gameluoj.js');
// 修复路径：从subpackages/sub-cook到code/game目录只需要两级../
const appState = require('../../code/game/appState.js');
// 引入数据交互模块
// 修复路径：从subpackages/sub-cook到code/game目录只需要两级../
const 数据交互 = require('../../code/game/gamedata.js');
// 引入菜板数据和材料库数据（延迟加载）
let 菜板数据;
let 材料库数据;

// 异步初始化依赖模块
function 初始化依赖模块() {
  return new Promise((resolve, reject) => {
    try {
      // 检查是否已经加载了菜板数据模块
      if (typeof 菜板数据 === 'undefined') {
        // 尝试引用菜板数据模块
        菜板数据 = require('../sub-caiban/caibandata.js');
      }
      
      // 检查是否已经加载了材料库数据模块
      if (typeof 材料库数据 === 'undefined') {
        // 尝试引用材料库数据模块
        材料库数据 = require('../sub-clk/clkdata.js');
      }
      
      resolve({ 菜板数据, 材料库数据 });
    } catch (error) {
      console.error('初始化依赖模块失败:', error);
      reject(error);
    }
  });
}

// 导出初始化函数，供外部调用
module.exports.初始化依赖模块 = 初始化依赖模块;

// 注意：不再自动调用初始化依赖模块，而是由使用方在确保分包加载完成后手动调用


// 初始化返回按钮标志
globalThis.通过返回按钮结束切菜游戏 = false;

// 返回按钮配置
const 返回按钮配置 = {
  x: 0.02, // 相对x坐标
  y: 0.02, // 相对y坐标
  width: 0.12, // 相对宽度
  height: 0.07, // 相对高度
  text: '返回'
};

// 食材对象数组
let 食材数组 = [];
// 游戏计时器
let 游戏计时器 = null;
// 游戏是否进行中
let 游戏进行中 = false;
// 切菜轨迹
let 切菜轨迹 = [];

// 检查是否点击了返回按钮
function 检查返回按钮点击(x, y, canvas) {
  const btnX = canvas.width * 返回按钮配置.x;
  const btnY = canvas.height * 返回按钮配置.y;
  const btnW = canvas.width * 返回按钮配置.width;
  const btnH = canvas.height * 返回按钮配置.height;

  return x >= btnX && x <= btnX + btnW && y >= btnY && y <= btnY + btnH;
}

// 处理返回按钮点击
function 处理返回按钮点击(完成回调) {
  结束游戏(null, null, 完成回调, true);
}

// 初始化切菜游戏
async function 初始化(canvas, ctx, 完成回调) {
  try {
    console.log('daoluoj.js: 开始初始化切菜游戏');
    
    // 首先确保依赖模块已初始化
    await 初始化依赖模块();
    console.log('daoluoj.js: 依赖模块初始化完成');
    
    // 设置游戏状态
    游戏进行中 = true;
    appState.setCurrentGame('dao');
    appState.setIsSubGameActive(true); // 激活子游戏状态
    console.log('daoluoj.js: 游戏状态设置完成');

    // 检查菜板是否有食材（在清空之前先检查）
    const 菜板食材 = 菜板数据.菜板材料;
    console.log('daoluoj.js: 菜板食材检查:', 菜板食材);
    if (!菜板食材 || 菜板食材.length === 0) {
      console.log('daoluoj.js: 菜板没有食材，游戏无法开始');
      wx.showToast({
        title: '请先从材料库,放置食材到菜板',
        icon: 'none',
        duration: 2000
      });
      // 重置游戏状态
      游戏进行中 = false;
      appState.setCurrentGame(null);
      appState.setIsSubGameActive(false);
      完成回调();
      return;
    }

    // 保存菜板食材数据副本，用于后续生成游戏食材
    const 菜板食材副本 = [...菜板食材];
    console.log('daoluoj.js: 保存菜板食材副本:', 菜板食材副本);

    // 清空菜板上的食材图标
    菜板数据.清空菜板();
    console.log('daoluoj.js: 菜板已清空');

    // 获取当前待制菜品
    let 当前菜品 = appState.get待制菜品();
    console.log('daoluoj.js: 当前待制菜品:', 当前菜品);

    // 如果没有待制菜品，尝试初始化
    if (!当前菜品) {
      console.log('daoluoj.js: 没有待制菜品，尝试初始化...');
      const 待制逻辑 = require('../sub-daizhi/daizluoj.js');
      
      // 尝试安全初始化待制数据
      const 待制数据 = 待制逻辑.安全初始化待制数据();
      当前菜品 = 待制数据.currentDish;
      console.log('daoluoj.js: 初始化后的菜品:', 当前菜品);
      
      // 如果还是没有菜品，提示用户
      if (!当前菜品) {
        console.log('daoluoj.js: 初始化菜品失败');
        wx.showToast({ title: '没有待制菜品，请先开始营业或初始化菜品', icon: 'none' });
        完成回调();
        return;
      } else {
        // 设置appState中的待制菜品
        appState.set待制菜品(当前菜品);
        console.log('daoluoj.js: 菜品设置成功:', 当前菜品.名称);
        wx.showToast({ title: `已自动初始化菜品: ${当前菜品.名称}`, icon: 'none' });
      }
    }

    // 初始化切菜数据 - 使用菜品名称
    console.log('daoluoj.js: 开始初始化切菜数据，菜品名称:', 当前菜品.名称);
    const 初始化结果 = await 切菜数据.初始化切菜数据(当前菜品.名称);
    if (!初始化结果) {
      console.log('daoluoj.js: 切菜数据初始化失败');
      wx.showToast({ title: '初始化切菜数据失败', icon: 'none' });
      完成回调();
      return;
    }
    console.log('daoluoj.js: 切菜数据初始化成功');

    // 清空食材数组
    食材数组 = [];

    // 生成初始食材
    console.log('daoluoj.js: 开始生成食材');
    生成食材(canvas, 菜板食材副本);
    console.log('daoluoj.js: 食材生成完成，食材数量:', 食材数组.length);

    // 开始游戏循环
    console.log('daoluoj.js: 开始游戏循环');
    开始游戏循环(canvas, ctx, 完成回调);

    // 添加触摸事件监听
    function handleTouchStart(e) {
      e.preventDefault();
      const touch = e.touches[0];
      const x = touch.clientX;
      const y = touch.clientY;

      // 检查是否点击了返回按钮
      if (检查返回按钮点击(x, y, canvas)) {
        处理返回按钮点击(完成回调);
        return;
      }

      // 开始记录切菜轨迹
      切菜轨迹 = [{ x, y }];
    }

    function handleTouchMove(e) {
      e.preventDefault();
      const touch = e.touches[0];
      const x = touch.clientX;
      const y = touch.clientY;

      // 添加到切菜轨迹
      切菜轨迹.push({ x, y });
    }

    function handleTouchEnd(e) {
      e.preventDefault();
      
      // 处理切菜逻辑
      处理切菜();
      
      // 清空切菜轨迹
      setTimeout(() => {
        切菜轨迹 = [];
      }, 100);
    }

    canvas.addEventListener('touchstart', handleTouchStart);
    canvas.addEventListener('touchmove', handleTouchMove);
    canvas.addEventListener('touchend', handleTouchEnd);
    
    console.log('daoluoj.js: 切菜游戏初始化完成');
    
  } catch (error) {
    console.error('daoluoj.js: 初始化切菜游戏失败:', error);
    wx.showToast({ title: '初始化切菜游戏失败', icon: 'none' });
    完成回调();
  }
}

// 生成食材
function 生成食材(canvas, 传入的菜板食材 = null) {
  // 从菜板获取食材或使用传入的食材数据
  const 菜板食材 = 传入的菜板食材 || 菜板数据.菜板材料;
  const 数据 = 切菜数据.获取切菜数据();
  const 当前菜品需求 = 数据.需要切的食材;

  console.log('生成食材函数: 菜板食材数据:', 菜板食材);
  console.log('生成食材函数: 当前菜品需求:', 当前菜品需求);

  // 检查菜板是否有食材
  if (!菜板食材 || 菜板食材.length === 0) {
    console.log('生成食材函数: 没有菜板食材，无法生成游戏食材');
    wx.showToast({
      title: '请先从材料库,放置食材到菜板',
      icon: 'none',
      duration: 2000
    });
    return;
  }

  // 使用菜板上的食材生成游戏食材
  菜板食材.forEach(材料对象 => {
    const 食材名 = 材料对象.名称;
    // 确定需要的数量（优先使用菜品需求，没有则默认为1）
    const 需要数量 = 当前菜品需求[食材名] || 1;
    console.log(`生成食材函数: 处理食材 ${食材名}，需要数量: ${需要数量}`);
    
    for (let i = 0; i < 需要数量; i++) {
      // 随机从左下角或右下角出现
      const 起始位置 = Math.random() > 0.5 ? 'left' : 'right';
      let x;
      
      if (起始位置 === 'left') {
        x = Math.random() * 100 + 50; // 左下角区域
      } else {
        x = canvas.width - (Math.random() * 100 + 120); // 右下角区域
      }
      
      const 新食材 = {
        名称: 食材名,
        x: x,
        y: canvas.height + 50, // 从屏幕底部出现
        width: 70,
        height: 70,
        速度: -(Math.random() * 3 + 2), // 负值表示向上移动
        旋转角度: 0,
        旋转速度: (Math.random() - 0.5) * 0.1,
        已切次数: 0,
        是否被切: false,
        切分状态: 0, // 0: 完整, 1: 被切一次, 2: 被切两次
        正确食材: 当前菜品需求.hasOwnProperty(食材名) // 标记是否为菜品所需食材
      };
      食材数组.push(新食材);
      console.log(`生成食材函数: 生成食材 ${食材名} 第${i+1}个，位置: (${x}, ${新食材.y})`);
    }
  });
}

// 绘制返回按钮
function 绘制返回按钮(ctx, canvas) {
  const x = canvas.width * 返回按钮配置.x;
  const y = canvas.height * 返回按钮配置.y;
  const w = canvas.width * 返回按钮配置.width;
  const h = canvas.height * 返回按钮配置.height;

  // 绘制按钮背景
  ctx.fillStyle = 'rgba(255, 0, 0, 0.7)';
  ctx.fillRect(x, y, w, h);

  // 绘制按钮边框
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);

  // 绘制按钮文字
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(返回按钮配置.text, x + w/2, y + h/2);
}

// 绘制背景
function 绘制背景(ctx, canvas) {
  // 创建深棕木色渐变
  const 渐变 = ctx.createLinearGradient(0, 0, 0, canvas.height);
  渐变.addColorStop(0, '#8B4513'); // 浅棕色
  渐变.addColorStop(1, '#5D4037'); // 深棕色

  // 绘制基础背景
  ctx.fillStyle = 渐变;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 添加木纹波动效果
  ctx.strokeStyle = 'rgba(139, 69, 19, 0.3)'; // 半透明棕色
  ctx.lineWidth = 1;
  const 波动频率 = 0.01;
  const 波动振幅 = 10;
  const 线间距 = 8;
  const 时间因子 = Date.now() * 0.001;

  for (let y = 0; y < canvas.height; y += 线间距) {
    ctx.beginPath();
    for (let x = 0; x < canvas.width; x++) {
      const 波动偏移 = Math.sin(x * 波动频率 + y * 0.1 + 时间因子) * 波动振幅;
      if (x === 0) {
        ctx.moveTo(x, y + 波动偏移);
      } else {
        ctx.lineTo(x, y + 波动偏移);
      }
    }
    ctx.stroke();
  }
}

// 开始游戏循环
function 开始游戏循环(canvas, ctx, 完成回调) {
  let 上次时间 = Date.now();

  function 游戏循环() {
    const 当前时间 = Date.now();
    const deltaTime = 当前时间 - 上次时间;
    上次时间 = 当前时间;

    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 绘制背景
    绘制背景(ctx, canvas);

    // 先绘制菜板（确保在最底层）
    //切菜渲染.绘制菜板(ctx, canvas);

    // 更新和绘制食材
    更新食材(deltaTime, canvas);
    切菜渲染.绘制食材(ctx, 食材数组);

    // 绘制切菜轨迹
    切菜渲染.绘制切菜轨迹(ctx, 切菜轨迹);

    // 绘制得分和状态
    切菜渲染.绘制游戏状态(ctx, canvas, 切菜数据.获取切菜数据());

    // 绘制返回按钮
    绘制返回按钮(ctx, canvas);

    // 检查游戏是否完成
    if (切菜数据.检查游戏完成() && 食材数组.every(食材 => 食材.y > canvas.height)) {
      结束游戏(canvas, ctx, 完成回调);
      return;
    }

    if (游戏进行中) {
      requestAnimationFrame(游戏循环);
    }
  }

  游戏循环();
}

// 更新食材状态
function 更新食材(deltaTime, canvas) {
  for (let i = 0; i < 食材数组.length; i++) {
    const 食材 = 食材数组[i];

    // 更新位置
    食材.y += 食材.速度;

    // 更新旋转角度
    食材.旋转角度 += 食材.旋转速度;

    // 检测是否超出画布
    if (食材.y > canvas.height + 50) {
      // 移除超出画布的食材
      食材数组.splice(i, 1);
      i--;
    }
  }

  // 如果食材数组为空，记录日志（不再重新生成食材）
  if (食材数组.length === 0) {
    console.log('更新食材函数: 所有食材已移除，等待游戏结束');
  }
}

// 处理切菜逻辑
function 处理切菜() {
  if (!游戏进行中 || 切菜轨迹.length < 2) return;

  // 遍历所有轨迹点，检测是否切中食材
  for (let i = 1; i < 切菜轨迹.length; i++) {
    const 前一点 = 切菜轨迹[i-1];
    const 当前点 = 切菜轨迹[i];

    // 检测线段是否切中食材
    检测线段切中食材(前一点.x, 前一点.y, 当前点.x, 当前点.y);
  }
}

// 检测线段是否切中食材
function 检测线段切中食材(x1, y1, x2, y2) {
  食材数组.forEach(食材 => {
    if (食材.是否被切) return;

    // 简化版：检测线段是否穿过食材矩形
    const 矩形 = {
      x: 食材.x,
      y: 食材.y,
      width: 食材.width,
      height: 食材.height
    };

    // 检测线段与矩形是否相交
    if (线段与矩形相交(x1, y1, x2, y2, 矩形)) {
      // 切中食材
      食材.已切次数 += 1;
      切菜数据.更新切菜次数(食材.名称);

      // 更新食材切分状态
      if (食材.已切次数 === 1) {
        食材.切分状态 = 1;
      } else if (食材.已切次数 >= 2) {
        食材.切分状态 = 2;
        食材.是否被切 = true;
      }

      // 添加切中效果（可选）
      食材.速度 = -1; // 稍微减慢速度
    }
  });
}

// 检测线段与矩形是否相交（简化版）
function 线段与矩形相交(x1, y1, x2, y2, 矩形) {
  // 检查线段的两个端点是否在矩形内
  if (点在矩形内(x1, y1, 矩形) || 点在矩形内(x2, y2, 矩形)) {
    return true;
  }

  // 检查线段是否与矩形的四条边相交
  // 上边界
  if (线段与线段相交(x1, y1, x2, y2, 矩形.x, 矩形.y, 矩形.x + 矩形.width, 矩形.y)) {
    return true;
  }
  // 下边界
  if (线段与线段相交(x1, y1, x2, y2, 矩形.x, 矩形.y + 矩形.height, 矩形.x + 矩形.width, 矩形.y + 矩形.height)) {
    return true;
  }
  // 左边界
  if (线段与线段相交(x1, y1, x2, y2, 矩形.x, 矩形.y, 矩形.x, 矩形.y + 矩形.height)) {
    return true;
  }
  // 右边界
  if (线段与线段相交(x1, y1, x2, y2, 矩形.x + 矩形.width, 矩形.y, 矩形.x + 矩形.width, 矩形.y + 矩形.height)) {
    return true;
  }

  return false;
}

// 检测点是否在矩形内
function 点在矩形内(x, y, 矩形) {
  return x >= 矩形.x && x <= 矩形.x + 矩形.width && y >= 矩形.y && y <= 矩形.y + 矩形.height;
}

// 检测线段与线段是否相交
function 线段与线段相交(x1, y1, x2, y2, x3, y3, x4, y4) {
  // 计算向量
  const denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
  const numeA = (x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3);
  const numeB = (x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3);

  // 线段平行
  if (denom === 0) {
    return false;
  }

  // 计算交点参数
  const uA = numeA / denom;
  const uB = numeB / denom;

  // 检查交点是否在线段上
  return uA >= 0 && uA <= 1 && uB >= 0 && uB <= 1;
}



// 检测是否切中食材
function 检测切中食材(x, y) {
  const 数据 = 切菜数据.获取切菜数据();
  
  for (let i = 0; i < 食材数组.length; i++) {
    const 食材 = 食材数组[i];

    // 简单的矩形碰撞检测
    if (
      x >= 食材.x &&
      x <= 食材.x + 食材.width &&
      y >= 食材.y &&
      y <= 食材.y + 食材.height
    ) {
      // 切中食材
      食材.已切次数 += 1;
      
      // 更新切菜数据
      切菜数据.更新切菜次数(食材.名称);

      // 检查是否达到需要的切次数
      const 需要的次数 = 数据.需要切的食材[食材.名称] || 2;
      if (食材.已切次数 >= 需要的次数) {
        食材.是否被切 = true;
      }

      // 更新切分状态
      食材.切分状态 = Math.min(2, 食材.已切次数);

      // 播放切菜音效
      // wx.createInnerAudioContext().src = '/audio/dao.mp3';
      // wx.createInnerAudioContext().play();
    }
  }
}

// 结束游戏
function 结束游戏(canvas, ctx, 完成回调, 是返回按钮触发) {
  游戏进行中 = false;
  appState.setCurrentGame('none');
  appState.setIsSubGameActive(false); // 取消子游戏激活状态

  // 获取切菜数据
  const 数据 = 切菜数据.获取切菜数据();
  const 得分 = 数据.得分;

  // 标记是否通过返回按钮结束游戏
  globalThis.通过返回按钮结束切菜游戏 = 是返回按钮触发 === true;

  // 显示得分
  wx.showToast({
    title: `切菜得分: ${得分}分`,
    icon: 'none',
    duration: 2000,
    success: () => {
      // 不再在切菜游戏结束时清空菜板图标
      // 菜板图标将在点击完成按钮后由okluoj.js处理
      console.log('切菜游戏结束，菜板图标将在点击完成按钮后清除');
      // 暂存得分到本地
      数据交互.写入本地存储('切菜得分', 得分);

      // 直接调用全局的处理切菜游戏结束函数
      globalThis.处理切菜游戏结束(得分);

      // 延迟重置游戏状态，确保用户有足够时间看到得分
      setTimeout(() => {
        切菜数据.重置切菜数据();
        食材数组 = [];
        切菜轨迹 = [];
        完成回调();
      }, 500);
    }
  });
}

// 暂停游戏
function 暂停游戏() {
  游戏进行中 = false;
  cancelAnimationFrame(游戏计时器);
}

// 恢复游戏
function 恢复游戏(canvas, ctx, 完成回调) {
  if (!游戏进行中) {
    游戏进行中 = true;
    开始游戏循环(canvas, ctx, 完成回调);
  }
}

module.exports = {
  初始化,
  暂停游戏,
  恢复游戏,
  初始化依赖模块
};
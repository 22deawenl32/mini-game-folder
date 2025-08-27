const 待制坐标 = require('./daizzuob.js');  // 同一目录下的文件，使用./
// 从subpackages/sub-daizhi到code/game目录需要两级../ (sub-daizhi→subpackages→项目根目录→code/game)
const 图片加载器 = require('../../code/game/imageLoader.js');
// 从subpackages/sub-daizhi到code/game目录需要两级../
const 数据交互 = require('../../code/game/gamedata.js');
// 从subpackages/sub-daizhi到subpackages/sub-dish-core目录需要一级../
const dishSpriteConfig = require('../sub-dish-core/dishSpriteConfig.js');

// 加载菜品精灵图
async function 加载菜品精灵图() {
  const spriteSheetKey = 'dishSpriteSheet';
  if (!图片加载器.获取图片(spriteSheetKey)) {
    await 图片加载器.加载单张图片(spriteSheetKey, dishSpriteConfig.spriteSheet);
  }
  return 图片加载器.获取图片(spriteSheetKey);
}

// 绘制菜品到圆框（仅放图片，不画圆框）
async function 绘制菜品到圆框(ctx, 菜品, canvas, 圆框索引) {
  const 圆框配置 = 待制坐标.获取圆框配置(圆框索引, canvas);
  if (!圆框配置) return;

  // 【保留必要校验】防止数据异常导致崩溃
  if (
    typeof 菜品 !== 'object' || 
    菜品 === null || 
    !菜品.名称 // 校验名称
  ) {
    console.warn('绘制异常：菜品数据不完整', 菜品);
    // 绘制默认占位（不显示文字）
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(
      圆框配置.x - 30, 
      圆框配置.y - 30, 
      60, 60
    );
    return;
  }

  // 加载精灵图
  const spriteSheet = await 加载菜品精灵图();
  if (!spriteSheet) {
    console.error('精灵图加载失败');
    ctx.fillStyle = '#ffebee'; // 浅红色表示加载失败
    ctx.fillRect(
      圆框配置.x - 30, 
      圆框配置.y - 30, 
      60, 60
    );
    return;
  }

  // 获取菜品在精灵图中的配置
  const dishConfig = dishSpriteConfig.dishes[菜品.名称];
  if (!dishConfig) {
    console.error(`未找到菜品配置: ${菜品.名称}`);
    ctx.fillStyle = '#ffebee'; // 浅红色表示配置缺失
    ctx.fillRect(
      圆框配置.x - 30, 
      圆框配置.y - 30, 
      60, 60
    );
    return;
  }

  // 正常绘制图片（从精灵图中裁剪）
  const 图片Size = 圆框配置.radius * 0.99;
  ctx.drawImage(
      spriteSheet,
      dishConfig.x, dishConfig.y, // 精灵图中的位置
      dishConfig.width, dishConfig.height, // 精灵图中的尺寸
      圆框配置.x - 图片Size / 2, 
      圆框配置.y - 图片Size / 2, 
      图片Size, 
      图片Size
    );
}


// 预加载菜品精灵图（替代单张图片预加载）
async function 预加载菜品图片() {
  try {
    await 加载菜品精灵图();
    console.log('成功预加载菜品精灵图');
    return true;
  } catch (error) {
    console.error('预加载菜品精灵图失败', error);
    return false;
  }
}

// 绘制当前待制菜品（包含倒计时）
async function 绘制当前待制菜品(ctx, canvas, 菜品) {
  const 圆框配置 = 待制坐标.获取圆框配置(1, canvas); // 第1个圆框是当前待制
  if (!圆框配置 || !菜品) return;
  
  // 绘制菜品图片
  await 绘制菜品到圆框(ctx, 菜品, canvas, 1);
  
  // 只对营业菜品显示倒计时（首登菜品跳过）
  if (!菜品.isFirstDish && 菜品.timeLimit) {
    const 剩余时间 = 菜品.timeLimit - (Date.now() - 菜品.startTime);
    const 剩余秒数 = Math.ceil(剩余时间 / 1000);
    
    // 绘制倒计时文字
    ctx.font = '16px Arial';
    ctx.fillStyle = 剩余秒数 < 10 ? 'red' : '#333'; // 快超时变红
    ctx.textAlign = 'center';
    ctx.fillText(`剩余${剩余秒数}s`, 圆框配置.x, 圆框配置.y + 圆框配置.radius + 20);
  }
}

// 绘制待制队列（第2-5个圆框）
async function 绘制待制队列(ctx, canvas, 队列) {
  // 队列不存在时不绘制
  if (!Array.isArray(队列)) return;
  
  for (let i = 0; i < 队列.length && i < 4; i++) {
    const 圆框索引 = i + 2; // 从第2个圆框开始
    await 绘制菜品到圆框(ctx, 队列[i], canvas, 圆框索引);
  }
}

// 绘制客人说话气泡（移除菜品名称显示）
async function 绘制客人说话气泡(ctx, canvas) {
  // 气泡样式
  const 气泡宽度 = 120;
  const 气泡高度 = 40;
  const 气泡X = canvas.width / 2 - 气泡宽度 / 2;
  const 气泡Y = canvas.height / 2 - 150;
  
  // 绘制气泡背景
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  // 【修复roundRect参数】使用数组格式明确四个角圆角半径
  ctx.roundRect(气泡X, 气泡Y, 气泡宽度, 气泡高度, [10, 10, 10, 10]); 
  ctx.fill();
  
  // 绘制气泡三角（简化版，添加安全检查避免报错）
  try {
    ctx.beginPath();
    // 确保所有坐标都是有效数字
    const tipX = 气泡X + 气泡宽度 / 2;
    const tipY = 气泡Y + 气泡高度;
    const rightX = tipX + 15;
    const rightY = tipY + 15;
    const leftX = tipX - 15;
    const leftY = tipY + 15;

    // 确保三角形在画布范围内
    if (
      tipX >= 0 && tipX <= canvas.width &&
      tipY >= 0 && tipY <= canvas.height &&
      rightX >= 0 && rightX <= canvas.width &&
      rightY >= 0 && rightY <= canvas.height &&
      leftX >= 0 && leftX <= canvas.width &&
      leftY >= 0 && leftY <= canvas.height
    ) {
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(rightX, rightY);
      ctx.lineTo(leftX, leftY);
      ctx.closePath();
      ctx.fill();
    }
  } catch (error) {
    console.warn('绘制气泡三角时出错:', error);
    // 出错时不绘制三角，避免影响整体气泡显示
  }
  
  // 绘制固定文字（不显示菜品名称）
  ctx.font = 'bold 14px Arial';
  ctx.fillStyle = '#333';
  ctx.textAlign = 'center';
  ctx.fillText('我要点餐', 气泡X + 气泡宽度 / 2, 气泡Y + 25);
  
  // 1秒后清除气泡
  return new Promise(resolve => {
    setTimeout(() => {
      ctx.clearRect(气泡X - 5, 气泡Y - 5, 气泡宽度 + 30, 气泡高度 + 25);
      resolve();
    }, 1000);
  });
}

// 导出所有方法
module.exports = {
  绘制菜品到圆框,
  预加载菜品图片,
  绘制当前待制菜品,
  绘制待制队列,
  绘制客人说话气泡
};
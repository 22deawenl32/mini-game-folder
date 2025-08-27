// 菜谱渲染：绘制弹窗、菜品、按钮
const cpmj数据 = require('./cpmjdata.js');
const dishSpriteConfig = require('./dishSpriteConfig.js');
const 图片加载器 = require('../../code/game/imageLoader.js');

// 加载菜品精灵图
async function 加载菜品精灵图() {
  const spriteSheetKey = 'dishSpriteSheet';
  if (!图片加载器.获取图片(spriteSheetKey)) {
    await 图片加载器.加载单张图片(spriteSheetKey, dishSpriteConfig.spriteSheet);
  }
  return 图片加载器.获取图片(spriteSheetKey);
}

// 绘制圆角矩形
function 绘制圆角矩形(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.arc(x + width - radius, y + radius, radius, 1.5 * Math.PI, 0);
  ctx.lineTo(x + width, y + height - radius);
  ctx.arc(x + width - radius, y + height - radius, radius, 0, 0.5 * Math.PI);
  ctx.lineTo(x + radius, y + height);
  ctx.arc(x + radius, y + height - radius, radius, 0.5 * Math.PI, Math.PI);
  ctx.lineTo(x, y + radius);
  ctx.arc(x + radius, y + radius, radius, Math.PI, 1.5 * Math.PI);
  ctx.closePath();
}

// 绘制弹窗背景（使用新的背景图片）
async function 绘制弹窗背景(ctx, canvas) {
  const 弹窗区域 = {
    x: canvas.width * 0.05,
    y: canvas.height * 0.05,
    width: canvas.width * 0.9,
    height: canvas.height * 0.9
  };

  // 加载背景图片
  const bgKey = 'cpmjBg';
  if (!图片加载器.获取图片(bgKey)) {
    await 图片加载器.加载单张图片(bgKey, './images/cpmj_bg.png');
  }
  const bgImg = 图片加载器.获取图片(bgKey);

  // 绘制背景图片
  if (bgImg) {
    ctx.drawImage(bgImg, 弹窗区域.x, 弹窗区域.y, 弹窗区域.width, 弹窗区域.height);
  } else {
    // 备选方案：如果图片加载失败，使用纯色背景
    ctx.fillStyle = '#fff8e1';
    ctx.fillRect(弹窗区域.x, 弹窗区域.y, 弹窗区域.width, 弹窗区域.height);
  }

  return 弹窗区域;
}

// 绘制菜品图片（从精灵图中裁剪）
async function 绘制菜品图片(ctx, 菜品, x, y, width, height) {
  // 加载精灵图
  const spriteSheet = await 加载菜品精灵图();
  if (!spriteSheet) {
    console.error('精灵图加载失败');
    return;
  }

  // 获取菜品在精灵图中的配置
  const dishConfig = dishSpriteConfig.dishes[菜品.名称];
  if (!dishConfig) {
    console.error(`未找到菜品配置: ${菜品.名称}`);
    return;
  }

  // 从精灵图中裁剪并绘制菜品图片
  ctx.drawImage(
    spriteSheet,
    dishConfig.x, dishConfig.y, // 精灵图中的位置
    dishConfig.w, dishConfig.h, // 精灵图中的尺寸
    x, y, // 目标位置
    width, height // 目标尺寸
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

// 绘制菜品列表（优化渲染顺序和闪烁问题）
async function 绘制菜品列表(ctx, canvas, 菜品列表) {
  const 弹窗区域 = await 绘制弹窗背景(ctx, canvas);
  const 列数 = 2; // 一行2个菜品
  const 行数 = 2;
  const 菜品宽 = (弹窗区域.width - 80) / 列数;
  const 菜品高 = (弹窗区域.height - 150) / 行数;
  
  // 预加载菜品精灵图（替代单张图片预加载）
  await 预加载菜品图片();

  // 检查精灵图是否加载成功
  const spriteSheet = 图片加载器.获取图片('dishSpriteSheet');
  if (!spriteSheet) {
    console.error('菜品精灵图加载失败');
    return;
  }
  
  // 绘制菜品卡片
  for (const [索引, 菜品] of 菜品列表.entries()) {
    // 获取菜品在精灵图中的配置
    const dishConfig = dishSpriteConfig.dishes[菜品.名称];
    if (!dishConfig) {
      console.error(`未找到菜品配置: ${菜品.名称}`);
      continue;
    }
    const 列 = 索引 % 列数;
    const 行 = Math.floor(索引 / 列数);
    const x = 弹窗区域.x + 40 + 列 * 菜品宽;
    const y = 弹窗区域.y + 80 + 行 * 菜品高;
    
    // 绘制菜品卡片背景（使用手动圆角矩形，移除背景色和填充）
    // ctx.fillStyle = 菜品.状态 === "locked" ? "#f5f5f5" : "#fff8e1";
    // 绘制圆角矩形(ctx, x, y, 菜品宽, 菜品高, 10);
    // ctx.fill();
    
    // 添加卡片边框
    ctx.strokeStyle = 菜品.状态 === "locked" ? "#ddd" : "#e6c773";
    ctx.lineWidth = 2;
    绘制圆角矩形(ctx, x, y, 菜品宽, 菜品高, 10);
    ctx.stroke();
    
    // 计算图片尺寸
    const 图片宽 = 菜品宽 * 0.7; // 缩小为菜品宽的70%
    const 图片高 = 图片宽; // 正方形
    
    // 绘制菜品图片（从精灵图中裁剪）
    if (菜品.状态 !== "locked") {
      ctx.drawImage(
        spriteSheet,
        dishConfig.x, dishConfig.y, // 精灵图中的位置
        dishConfig.w, dishConfig.h, // 精灵图中的尺寸
        x + (菜品宽 - 图片宽)/2, y + 10, // 目标位置
        图片宽, 图片高 // 目标尺寸
      );
    } else {
      // 未解锁菜品显示提示
      ctx.font = '16px Arial';
      ctx.fillStyle = '#999';
      ctx.textAlign = 'center';
      ctx.fillText('未解锁', x + 菜品宽/2, y + 30);
    }
    
    // 菜品信息（优化文字布局）
    ctx.font = 'bold 16px Arial';
    ctx.fillStyle = '#333';
    ctx.textAlign = 'center';
    ctx.fillText(菜品.名称, x + 菜品宽/2, y + 图片高 + 30);
    
    // 学习/熟练度显示（优化显示位置和样式）
    if (菜品.状态 === "locked") {
      // 未解锁：显示价格和学习按钮
      ctx.fillStyle = '#f00';
      ctx.font = 'bold 16px Arial';
      ctx.fillText('1000$', x + 菜品宽/2, y + 图片高 + 60);
      
      // 绘制学习按钮（使用手动圆角矩形，只保留边框）
      ctx.strokeStyle = '#4A6FA5';
      ctx.lineWidth = 2;
      绘制圆角矩形(ctx, x + 菜品宽/2 - 30, y + 图片高 + 70, 60, 25, 5);
      ctx.stroke();
      
      // 按钮文字
      ctx.font = '14px Arial';
      ctx.fillStyle = '#4A6FA5';
      ctx.fillText('学习', x + 菜品宽/2, y + 图片高 + 88);
    } else {
      // 已解锁：显示好评次数和星星（1次好评 = 1颗星）
      ctx.font = '14px Arial';
      ctx.fillStyle = '#666';
      ctx.textAlign = 'center';
      ctx.fillText(`好评: ${菜品.熟练度}次`, x + 菜品宽/2, y + 图片高 + 50);
      
      // 绘制星星（直接用好评次数决定星星数量，最多5颗）
      const 星星数量 = Math.min(菜品.熟练度, 5);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i < 星星数量 ? '#FFD700' : '#eee';
        绘制星星(ctx, x + 菜品宽/2 - 50 + i*25, y + 图片高 + 80, 15);
      }
    }
  }
}

// 绘制星星（优化形状，使用更标准的星星形状）
function 绘制星星(ctx, x, y, 大小) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const angle1 = (Math.PI / 2 + i * 2 * Math.PI / 5);
    const angle2 = (Math.PI / 2 + (i + 0.5) * 2 * Math.PI / 5);
    const x1 = x + Math.cos(angle1) * 大小;
    const y1 = y - Math.sin(angle1) * 大小;
    const x2 = x + Math.cos(angle2) * 大小 * 0.4; // 内点半径为外点的0.4倍
    const y2 = y - Math.sin(angle2) * 大小 * 0.4;
    
    if (i === 0) {
      ctx.moveTo(x1, y1);
    } else {
      ctx.lineTo(x1, y1);
    }
    ctx.lineTo(x2, y2);
  }
  ctx.closePath();
  ctx.fill();
}

// 绘制导航按钮（优化按钮样式和位置）
function 绘制导航按钮(ctx, canvas, 当前页, 最大页数) {
  const 弹窗区域 = {
    x: canvas.width * 0.05,
    y: canvas.height * 0.05,
    width: canvas.width * 0.9,
    height: canvas.height * 0.9
  };
  
  // 按钮样式配置
  const 按钮高度 = 40;
  const 按钮宽度 = 80;
  const 按钮间距 = 20;
  
  // 计算按钮位置
  const 按钮区域宽度 = 按钮宽度 * 3 + 按钮间距 * 2;
  const 按钮起始X = 弹窗区域.x + (弹窗区域.width - 按钮区域宽度) / 2;
  const 按钮Y = 弹窗区域.y + 弹窗区域.height - 60;
  
  // 上一页按钮
  const 上一页X = 按钮起始X;
  const 上一页可用 = 当前页 > 0;
  ctx.strokeStyle = 上一页可用 ? '#4A6FA5' : '#ccc';
  ctx.lineWidth = 2;
  绘制圆角矩形(ctx, 上一页X, 按钮Y, 按钮宽度, 按钮高度, 5);
  ctx.stroke();
  
  // 上一页按钮文字
  ctx.font = 'bold 16px Arial';
  ctx.fillStyle = 上一页可用 ? '#4A6FA5' : '#ccc';
  ctx.textAlign = 'center';
  ctx.fillText('上一页', 上一页X + 按钮宽度/2, 按钮Y + 按钮高度/2 + 5);
  
  // 下一页按钮
  const 下一页X = 按钮起始X + 按钮宽度 + 按钮间距;
  const 下一页可用 = 当前页 < 最大页数 - 1;
  ctx.strokeStyle = 下一页可用 ? '#4A6FA5' : '#ccc';
  ctx.lineWidth = 2;
  绘制圆角矩形(ctx, 下一页X, 按钮Y, 按钮宽度, 按钮高度, 5);
  ctx.stroke();
  
  // 下一页按钮文字
  ctx.fillStyle = 下一页可用 ? '#4A6FA5' : '#ccc';
  ctx.fillText('下一页', 下一页X + 按钮宽度/2, 按钮Y + 按钮高度/2 + 5);
  
  // 关闭按钮
  const 关闭X = 按钮起始X + (按钮宽度 + 按钮间距) * 2;
  ctx.strokeStyle = '#ff4444';
  ctx.lineWidth = 2;
  绘制圆角矩形(ctx, 关闭X, 按钮Y, 按钮宽度, 按钮高度, 5);
  ctx.stroke();
  
  // 关闭按钮文字
  ctx.fillStyle = '#ff4444';
  ctx.fillText('关闭', 关闭X + 按钮宽度/2, 按钮Y + 按钮高度/2 + 5);
}

// 判断点击是否为关闭按钮
function 点击关闭按钮(x, y, canvas) {
  const 弹窗区域 = {
    x: canvas.width * 0.05,
    y: canvas.height * 0.05,
    width: canvas.width * 0.9,
    height: canvas.height * 0.9
  };
  
  const 按钮高度 = 40;
  const 按钮宽度 = 80;
  const 按钮间距 = 20;
  const 按钮区域宽度 = 按钮宽度 * 3 + 按钮间距 * 2;
  const 按钮起始X = 弹窗区域.x + (弹窗区域.width - 按钮区域宽度) / 2;
  const 按钮Y = 弹窗区域.y + 弹窗区域.height - 60;
  const 关闭X = 按钮起始X + (按钮宽度 + 按钮间距) * 2;
  
  return x > 关闭X && x < 关闭X + 按钮宽度 && y > 按钮Y && y < 按钮Y + 按钮高度;
}

// 获取关闭按钮区域（用于触摸判断）
function 获取关闭按钮区域(canvas) {
  const 弹窗区域 = {
    x: canvas.width * 0.05,
    y: canvas.height * 0.05,
    width: canvas.width * 0.9,
    height: canvas.height * 0.9
  };
  
  const 按钮高度 = 40;
  const 按钮宽度 = 80;
  const 按钮间距 = 20;
  const 按钮区域宽度 = 按钮宽度 * 3 + 按钮间距 * 2;
  const 按钮起始X = 弹窗区域.x + (弹窗区域.width - 按钮区域宽度) / 2;
  const 按钮Y = 弹窗区域.y + 弹窗区域.height - 60;
  const 关闭X = 按钮起始X + (按钮宽度 + 按钮间距) * 2;
  
  return {
    x: 关闭X,
    y: 按钮Y,
    width: 按钮宽度,
    height: 按钮高度
  };
}

// 判断点击是否为上一页按钮
function 点击上一页按钮(x, y, canvas) {
  const 弹窗区域 = {
    x: canvas.width * 0.05,
    y: canvas.height * 0.05,
    width: canvas.width * 0.9,
    height: canvas.height * 0.9
  };
  
  const 按钮高度 = 40;
  const 按钮宽度 = 80;
  const 按钮间距 = 20;
  const 按钮区域宽度 = 按钮宽度 * 3 + 按钮间距 * 2;
  const 按钮起始X = 弹窗区域.x + (弹窗区域.width - 按钮区域宽度) / 2;
  const 按钮Y = 弹窗区域.y + 弹窗区域.height - 60;
  const 上一页X = 按钮起始X;
  
  return x > 上一页X && x < 上一页X + 按钮宽度 && y > 按钮Y && y < 按钮Y + 按钮高度;
}

// 判断点击是否为下一页按钮
function 点击下一页按钮(x, y, canvas) {
  const 弹窗区域 = {
    x: canvas.width * 0.05,
    y: canvas.height * 0.05,
    width: canvas.width * 0.9,
    height: canvas.height * 0.9
  };
  
  const 按钮高度 = 40;
  const 按钮宽度 = 80;
  const 按钮间距 = 20;
  const 按钮区域宽度 = 按钮宽度 * 3 + 按钮间距 * 2;
  const 按钮起始X = 弹窗区域.x + (弹窗区域.width - 按钮区域宽度) / 2;
  const 按钮Y = 弹窗区域.y + 弹窗区域.height - 60;
  const 下一页X = 按钮起始X + 按钮宽度 + 按钮间距;
  
  return x > 下一页X && x < 下一页X + 按钮宽度 && y > 按钮Y && y < 按钮Y + 按钮高度;
}

// 判断点击的是哪个菜品（用于学习按钮）
function 判断点击哪个菜品(x, y, canvas) {
  const 弹窗区域 = {
    x: canvas.width * 0.05,
    y: canvas.height * 0.05,
    width: canvas.width * 0.9,
    height: canvas.height * 0.9
  };
  const 列数 = 2;
  const 行数 = 2;
  const 菜品宽 = (弹窗区域.width - 80) / 列数;
  const 菜品高 = (弹窗区域.height - 150) / 行数;
  
  // 遍历4个菜品，判断点击位置
  for (let 索引 = 0; 索引 < 4; 索引++) {
    const 列 = 索引 % 列数;
    const 行 = Math.floor(索引 / 列数);
    const 菜品x = 弹窗区域.x + 40 + 列 * 菜品宽;
    const 菜品y = 弹窗区域.y + 80 + 行 * 菜品高;
    
    // 点击在菜品区域内
    if (x > 菜品x && x < 菜品x + 菜品宽 && y > 菜品y && y < 菜品y + 菜品高) {
      // 检查是否点击了学习按钮
      const 按钮Y = 菜品y + 菜品高 - 35; // 按钮位置
      if (y > 按钮Y && y < 按钮Y + 25) {
        return 索引; // 返回菜品索引
      }
    }
  }
  return -1; // 未点击任何菜品
}

// 获取学习按钮区域（用于触摸判断）
function 获取学习按钮区域(canvas, 菜品索引) {
  const 弹窗区域 = {
    x: canvas.width * 0.05,
    y: canvas.height * 0.05,
    width: canvas.width * 0.9,
    height: canvas.height * 0.9
  };
  const 列数 = 2;
  const 行数 = 2;
  const 菜品宽 = (弹窗区域.width - 80) / 列数;
  const 菜品高 = (弹窗区域.height - 150) / 行数;
  
  const 列 = 菜品索引 % 列数;
  const 行 = Math.floor(菜品索引 / 列数);
  const 菜品x = 弹窗区域.x + 40 + 列 * 菜品宽;
  const 菜品y = 弹窗区域.y + 80 + 行 * 菜品高;
  
  return {
    x: 菜品x + 菜品宽/2 - 30,
    y: 菜品y + 菜品高 - 35,
    width: 60,
    height: 25
  };
}

// 学习菜品（处理学习按钮点击事件）
function 学习菜品(菜品索引) {
  const 菜品 = cpmj数据.页面[cpmj数据.当前页].菜品[菜品索引];
  if (菜品 && 菜品.状态 === "locked" && cpmj数据.金钱 >= 1000) {
    // 扣钱
    cpmj数据.金钱 -= 1000;
    // 解锁菜品
    菜品.状态 = "unlocked";
    // 设置实际加载路径
    菜品.实际加载路径 = `./images/${菜品.图片}`;
    console.log(`成功学习菜品: ${菜品.名称}`);
    return true;
  }
  return false;
}

// 绘制菜品详情弹窗
async function 绘制菜品详情弹窗(ctx, canvas, 菜品) {
  const 弹窗区域 = {
    x: canvas.width * 0.15,
    y: canvas.height * 0.15,
    width: canvas.width * 0.7,
    height: canvas.height * 0.7
  };
  
  // 弹窗背景
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  绘制圆角矩形(ctx, 弹窗区域.x, 弹窗区域.y, 弹窗区域.width, 弹窗区域.height, 15);
  ctx.fill();
  
  // 弹窗边框
  ctx.strokeStyle = '#4A6FA5';
  ctx.lineWidth = 3;
  绘制圆角矩形(ctx, 弹窗区域.x, 弹窗区域.y, 弹窗区域.width, 弹窗区域.height, 15);
  ctx.stroke();
  
  // 标题
  ctx.font = 'bold 24px Arial';
  ctx.fillStyle = '#333';
  ctx.textAlign = 'center';
  ctx.fillText(菜品.名称, 弹窗区域.x + 弹窗区域.width/2, 弹窗区域.y + 40);
  
  // 图片
  const 图片宽 = 弹窗区域.width * 0.6;
  const 图片高 = 图片宽 * 0.75; // 假设图片比例4:3
  if (菜品._img && 菜品._img.width > 0) {
    ctx.drawImage(
      菜品._img, 
      弹窗区域.x + (弹窗区域.width - 图片宽)/2, 
      弹窗区域.y + 80, 
      图片宽, 
      图片高
    );
  } else if (菜品.状态 !== "locked") {
    // 如果是已解锁菜品但精灵图未加载成功
    ctx.font = '14px Arial';
    ctx.fillStyle = '#999';
    ctx.textAlign = 'center';
    ctx.fillText('图片加载中...', 弹窗区域.x + 弹窗区域.width/2, 弹窗区域.y + 80 + 图片高/2);
    
    // 尝试重新加载精灵图
    try {
      await 加载菜品精灵图();
      // 重新渲染界面以显示图片
      渲染菜谱界面(ctx, canvas);
    } catch (error) {
      console.error('重新加载精灵图失败', error);
    }
  }
  
  // 价格
  ctx.font = 'bold 18px Arial';
  ctx.fillStyle = '#f00';
  ctx.textAlign = 'left';
  ctx.fillText(`售价: ${菜品.价格}元`, 弹窗区域.x + 50, 弹窗区域.y + 80 + 图片高 + 30);
  
  // 食材
  ctx.font = '16px Arial';
  ctx.fillStyle = '#333';
  ctx.fillText('食材:', 弹窗区域.x + 50, 弹窗区域.y + 80 + 图片高 + 60);
  菜品.食材.forEach((食材, 索引) => {
    ctx.fillText(`- ${食材}`, 弹窗区域.x + 80, 弹窗区域.y + 80 + 图片高 + 90 + 索引 * 25);
  });
  
  // 关闭按钮
  ctx.strokeStyle = '#ff4444';
  ctx.lineWidth = 2;
  绘制圆角矩形(ctx, 弹窗区域.x + 弹窗区域.width - 40, 弹窗区域.y + 10, 30, 30, 5);
  ctx.stroke();
  
  // 关闭按钮文字
  ctx.font = 'bold 16px Arial';
  ctx.fillStyle = '#ff4444';
  ctx.textAlign = 'center';
  ctx.fillText('X', 弹窗区域.x + 弹窗区域.width - 25, 弹窗区域.y + 30);
}

// 判断是否点击菜品详情弹窗关闭按钮
function 点击详情关闭按钮(x, y, canvas) {
  const 弹窗区域 = {
    x: canvas.width * 0.15,
    y: canvas.height * 0.15,
    width: canvas.width * 0.7,
    height: canvas.height * 0.7
  };
  
  return (
    x > 弹窗区域.x + 弹窗区域.width - 40 && 
    x < 弹窗区域.x + 弹窗区域.width - 10 && 
    y > 弹窗区域.y + 10 && 
    y < 弹窗区域.y + 40
  );
}

// 渲染完整菜谱界面（主函数）
async function 渲染菜谱界面(ctx, canvas) {
  const 当前页面数据 = cpmj数据.页面[cpmj数据.当前页];
  if (!当前页面数据) return;
  
  // 清空画布
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // 绘制菜品列表
  await 绘制菜品列表(ctx, canvas, 当前页面数据.菜品);
  
  // 绘制导航按钮
  绘制导航按钮(ctx, canvas, cpmj数据.当前页, cpmj数据.页面.length);
  
  // 显示金钱
  ctx.font = 'bold 18px Arial';
  ctx.fillStyle = '#333';
  ctx.textAlign = 'left';
  ctx.fillText(`金钱: ${cpmj数据.金钱}元`, canvas.width * 0.05 + 20, canvas.height * 0.05 + 40);
  
  // 显示餐馆等级
  ctx.fillText(`餐馆等级: ${cpmj数据.餐馆等级}`, canvas.width * 0.05 + 20, canvas.height * 0.05 + 70);
  
  // 如果显示详情，绘制详情弹窗
  if (cpmj数据.显示详情 && cpmj数据.选中菜品 !== null) {
    const 选中菜品 = 当前页面数据.菜品[cpmj数据.选中菜品];
    if (选中菜品) {
      await 绘制菜品详情弹窗(ctx, canvas, 选中菜品);
    }
  }
}

// 导出所有函数
module.exports = {
  渲染菜谱界面,
  绘制菜品列表,
  点击关闭按钮,
  点击上一页按钮,
  点击下一页按钮,
  判断点击哪个菜品,
  获取学习按钮区域,
  学习菜品,
  点击详情关闭按钮,
  绘制导航按钮,
  绘制菜品详情弹窗
};
// 绘制背景图
function 绘制背景(ctx, canvas, 背景图) {
  if (背景图 && 背景图.complete) {
    ctx.drawImage(背景图, 0, 0, canvas.width, canvas.height);
  }
}

// 绘制动物（带血量显示 + 确保可见的随机移动）
function 绘制动物(ctx, 动物列表, 精灵图, canvas) {
  if (!精灵图 || !精灵图.complete || !canvas) return;
  动物列表.forEach(animal => {
    if (animal.hp <= 0 && animal.回收进度 === 1) return;

    // 【初始化随机移动参数】只执行一次
    if (!animal.moveParams) {
      // 存储移动相关参数，避免与其他属性冲突
      animal.moveParams = {
        // 降低速度，调整为 0.2 - 0.8 之间，数值越小速度越慢
        speed: 0.2 + Math.random() * 1, 
        dirX: Math.random() > 0.5 ? 1 : -1, // 随机X方向
        dirY: Math.random() > 0.5 ? 1 : -1, // 随机Y方向
        // 移动范围：图三以上（根据实际像素调整，假设图三顶部在画布高度 1/3 位置）
        minY: canvas.height * 0.001, 
        maxY: canvas.height * 0.2, // 图二范围，可根据实际调整
        minX: 0,
        maxX: canvas.width
      };

      // 确保动物初始位置在可见范围内
      if (animal.x < animal.moveParams.minX) animal.x = animal.moveParams.minX;
      if (animal.x > animal.moveParams.maxX) animal.x = animal.moveParams.maxX;
      if (animal.y < animal.moveParams.minY) animal.y = animal.moveParams.minY;
      if (animal.y > animal.moveParams.maxY) animal.y = animal.moveParams.maxY;
    }

    // 【随机移动逻辑】仅在未回收状态下生效
    if (animal.回收进度 === 0) {
      const { speed, dirX, dirY, minX, maxX, minY, maxY } = animal.moveParams;

      // 更新位置
      animal.x += speed * dirX;
      animal.y += speed * dirY;

      // 边界检测与反弹
      if (animal.x <= minX || animal.x >= maxX) {
        animal.moveParams.dirX *= -1; // X方向反转
      }
      if (animal.y <= minY || animal.y >= maxY) {
        animal.moveParams.dirY *= -1; // Y方向反转
      }
    }

    // 原有绘制参数计算
    const { x: spriteX, y: spriteY, w: spriteW, h: spriteH } = animal.spriteRect;
    let drawX = animal.x;
    let drawY = animal.y;
    let drawW = spriteW;
    let drawH = spriteH;

    // 回收动画逻辑（保持不变）
    if (animal.回收进度 > 0 && animal.回收进度 < 1) {
      const scale = 1 - animal.回收进度;
      drawX = animal.回收目标X + (animal.x - animal.回收目标X) * scale;
      drawY = animal.回收目标Y + (animal.y - animal.回收目标Y) * scale;
      drawW = spriteW * scale;
      drawH = spriteH * scale;
    }

    // 绘制动物
    ctx.drawImage(
      精灵图,
      spriteX, spriteY, spriteW, spriteH,
      drawX, drawY, drawW, drawH
    );

    // 绘制血条（替换原文字显示）
    if (animal.hp > 0 && animal.回收进度 === 0) {
      // 血条配置
      const 血条高度 = 5;
      const 血条宽度 = drawW * 0.5; // 血条宽度为动物宽度的80%
      const 血条X = drawX + (drawW - 血条宽度) / 2; // 水平居中
      const 血条Y = drawY - 0.1; // 位于动物上方

      // 绘制血条背景（灰色）
      ctx.fillStyle = '#999';
      ctx.fillRect(血条X, 血条Y, 血条宽度, 血条高度);
      ctx.strokeStyle = '#333';
      ctx.strokeRect(血条X, 血条Y, 血条宽度, 血条高度);

      // 计算最大血量（根据动物类型获取初始HP）
      const 最大血量 = 
        animal.id === 'sheep' ? 12 :
        animal.id === 'cow' ? 10 :
        animal.id === 'pig' ? 8 :
        (animal.id === 'duck' || animal.id === 'goose') ? 6 :
        animal.id === 'chicken' ? 3 : 1;

      // 绘制当前血量（红色）
      const 血量比例 = animal.hp / 最大血量;
      ctx.fillStyle = 血量比例 > 0.5 ? '#4CAF50' : 血量比例 > 0.2 ? '#FFC107' : '#F44336';
      ctx.fillRect(血条X, 血条Y, 血条宽度 * 血量比例, 血条高度);
      // 绘制血量数值（白色文字）
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `${animal.hp}/${最大血量}`, 
        血条X + 血条宽度 / 2, 
        血条Y + 血条高度 / 2
      );
    }
  });
}

// 绘制子弹（保持不变）
function 绘制子弹(ctx, 子弹列表, 子弹图) {
  // 确保子弹图已加载
  if (!子弹图 || !子弹图.complete) {
    // 子弹图未加载时用红色圆点代替
    子弹列表.forEach(bullet => {
      if (bullet.已命中) return;
      ctx.fillStyle = 'red';
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, 6, 0, Math.PI * 2);
      ctx.fill();
    });
    return;
  }
  
  子弹列表.forEach(bullet => {
    if (bullet.已命中) return;
    
    // 计算子弹旋转角度（朝向目标）
    const 角度 = Math.atan2(bullet.目标Y - bullet.y, bullet.目标X - bullet.x);
    
    // 保存当前绘制状态
    ctx.save();
    
    // 移动原点到子弹位置
    ctx.translate(bullet.x, bullet.y);
    
    // 旋转子弹（朝向目标方向）
    ctx.rotate(角度);
    
    // 灵活绘制参数：基于图片尺寸居中，避免写死
    const 绘制宽度 = 40;
    const 绘制高度 = 40;
    // 计算居中偏移（基于图片原始比例）
    const 偏移X = -子弹图.width / (子弹图.height / 绘制高度) / 2;
    const 偏移Y = -绘制高度 / 2;
    
    ctx.drawImage(
      子弹图,
      0, 0, 子弹图.width, 子弹图.height,  // 源图使用完整尺寸
      偏移X, 偏移Y, 绘制宽度, 绘制高度   // 目标位置居中绘制
    );
    
    // 恢复绘制状态
    ctx.restore();
  });
}

// 绘制材料袋（保持不变）
function 绘制材料袋(ctx, canvas, 材料袋, 材料袋图) {
  const 材料袋X = canvas.width * 0.02;
  const 材料袋Y = canvas.height * 0.92;
  const 材料袋宽 = canvas.width * 0.15;
  const 材料袋高 = canvas.height * 0.1;
  
  // 绘制材料袋背景
  if (材料袋图 && 材料袋图.complete) {
    ctx.drawImage(材料袋图, 材料袋X, 材料袋Y, 材料袋宽, 材料袋高);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(材料袋X, 材料袋Y, 材料袋宽, 材料袋高);
    ctx.strokeStyle = '#ccc';
    ctx.strokeRect(材料袋X, 材料袋Y, 材料袋宽, 材料袋高);
  }
  
  // 绘制材料文字
  ctx.fillStyle = 'black';
  const 文字大小 = canvas.height * 0.02;
  ctx.font = `bold ${文字大小}px Arial`;
  
  let 起始X = 材料袋X + 材料袋宽 + 10; // 起始X位置
  const 固定Y = 材料袋Y + 材料袋高 / 2; // 固定Y位置（垂直居中）
  const 间距 = canvas.width * 0.12; // 每个材料项之间的间距
  
  Object.keys(材料袋).forEach((材料, 索引) => {
    if (材料袋[材料] > 0) {
      // 计算当前项的X位置
      const 当前X = 起始X + 索引 * 间距;
      
      // 确保不超出画布右边界
      if (当前X + 间距 < canvas.width * 0.95) {
        ctx.fillText(
          `${材料}: ${材料袋[材料]}`,
          当前X,
          固定Y,
          间距 // 文本最大宽度限制
        );
      }
    }
  });
}

// 绘制厨师（保持不变）
function 绘制厨师(ctx, 厨师配置, 厨师图) {
  if (!厨师图 || !厨师图.complete) return;
  
  const { x, y, w, h } = 厨师配置;
  ctx.drawImage(厨师图, x, y, w, h);
}

// 绘制返回按钮（保持不变）
function 绘制返回按钮(ctx, canvas) {
  const 按钮X = canvas.width * 0.88;
  const 按钮Y = canvas.height * 0.95;
  const 按钮宽 = canvas.width * 0.13;
  const 按钮高 = canvas.height * 0.05;
  
  // 按钮背景
  ctx.fillStyle = '#ff4d4f';
  ctx.fillRect(按钮X, 按钮Y, 按钮宽, 按钮高);
  
  // 按钮边框
  ctx.strokeStyle = 'white';
  ctx.lineWidth = 2;
  ctx.strokeRect(按钮X, 按钮Y, 按钮宽, 按钮高);
  
  // 按钮文字
  ctx.fillStyle = 'white';
  ctx.font = `bold ${canvas.height * 0.025}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('返回', 按钮X + 按钮宽/2, 按钮Y + 按钮高/2);
}

module.exports = {
  绘制背景,
  绘制动物,
  绘制子弹,
  绘制材料袋,
  绘制厨师,
  绘制返回按钮
};

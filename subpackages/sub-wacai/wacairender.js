// 绘制背景图
function 绘制背景(ctx, canvas, 背景图) {
  if (背景图 && 背景图.complete) {
    ctx.drawImage(背景图, 0, 0, canvas.width, canvas.height);
  }
}

// 绘制食材
function 绘制食材(ctx, 食材列表, 精灵图) {
  if (!精灵图 || !精灵图.complete) return;
  食材列表.forEach(food => {
    if (food.回收进度 === 1) return;

    const { x: spriteX, y: spriteY, w: spriteW, h: spriteH } = food.spriteRect;
    // 将图标缩小一倍
    let drawX = food.x;
    let drawY = food.y;
    let drawW = spriteW / 3;
    let drawH = spriteH / 3;

    // 回收动画逻辑
    if (food.回收进度 > 0 && food.回收进度 < 1) {
      const scale = 1 - food.回收进度;
      drawX = food.回收目标X + (food.x - food.回收目标X) * scale;
      drawY = food.回收目标Y + (food.y - food.回收目标Y) * scale;
      drawW = spriteW * scale;
      drawH = spriteH * scale;
    }

    // 绘制食材
    ctx.drawImage(
      精灵图,
      spriteX, spriteY, spriteW, spriteH,
      drawX, drawY, drawW, drawH
    );


  });
}

// 绘制钩子
function 绘制钩子(ctx, 钩子, 钩子图, 角度, 长度) {
  if (!钩子图 || !钩子图.complete) {
    // 钩子图未加载时用简单图形代替
    ctx.save();
    ctx.translate(钩子.x, 钩子.y);
    ctx.rotate(角度);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 钩子.height + 长度);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 20; // 再放大两倍（总共四倍）
    ctx.stroke();
    // 绘制钩子头部
    ctx.fillStyle = '#999';
    ctx.beginPath();
    ctx.arc(0, 钩子.height + 长度, 40, 0, Math.PI * 2); // 再放大两倍（总共四倍）
    ctx.fill();
    ctx.restore();


    return;
  }

  // 绘制钩子线
  ctx.save();
  ctx.translate(钩子.x, 钩子.y);
  ctx.rotate(角度);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 长度);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 12; // 再放大两倍（总共四倍）
  ctx.stroke();

  // 绘制钩子头部
  const 钩子头部宽度 = 40; // 再放大两倍（总共四倍）
  const 钩子头部高度 = 40; // 再放大两倍（总共四倍）
  ctx.drawImage(
    钩子图,
    0, 0, 钩子图.width, 钩子图.height,
    -钩子头部宽度/2, 长度, 钩子头部宽度, 钩子头部高度
  );
  ctx.restore();


}

// 绘制材料袋
function 绘制材料袋(ctx, canvas, 材料袋, 材料袋图, 钩子) {
  // 材料袋放置在钩子的坐标上
  const 材料袋X = 钩子.x - canvas.width * 0.075; // 居中在钩子X坐标
  const 材料袋Y = 钩子.y; // 与钩子Y坐标相同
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
}

// 绘制材料文字（屏幕上方两行排列）
function 绘制材料文字(ctx, canvas, 材料袋) {
  ctx.fillStyle = 'black';
  const 文字大小 = canvas.height * 0.025;
  ctx.font = `bold ${文字大小}px Arial`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  
  const 起始X = canvas.width * 0.05;
  const 第一行Y = canvas.height * 0.02;
  const 第二行Y = 第一行Y + 文字大小 * 1.5;
  const 间距 = canvas.width * 0.15; // 每个材料项之间的间距
  
  const 材料列表 = Object.keys(材料袋).filter(材料 => 材料袋[材料] > 0);
  
  // 计算分成两行的分界点
  const 分界索引 = Math.ceil(材料列表.length / 2);
  const 第一行材料 = 材料列表.slice(0, 分界索引);
  const 第二行材料 = 材料列表.slice(分界索引);
  
  // 绘制第一行
  第一行材料.forEach((材料, 索引) => {
    const 当前X = 起始X + 索引 * 间距;
    if (当前X + 间距 < canvas.width * 0.95) {
      ctx.fillText(
        `${材料}: ${材料袋[材料]}`,
        当前X,
        第一行Y,
        间距 // 文本最大宽度限制
      );
    }
  });
  
  // 绘制第二行
  第二行材料.forEach((材料, 索引) => {
    const 当前X = 起始X + 索引 * 间距;
    if (当前X + 间距 < canvas.width * 0.95) {
      ctx.fillText(
        `${材料}: ${材料袋[材料]}`,
        当前X,
        第二行Y,
        间距 // 文本最大宽度限制
      );
    }
  });
}

// 绘制返回按钮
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
  绘制食材,
  绘制钩子,
  绘制材料袋,
  绘制材料文字,
  绘制返回按钮
};
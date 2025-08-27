// 刀按钮切菜游戏样式渲染文件
// 分包引用主包模块必须使用绝对路径
// 修复路径：从subpackages/sub-cook到code目录只需两级../
const 图片加载器 = require('../../code/game/imageLoader.js');
// 引入分包加载管理器
const subpackageLoader = require('../../code/common/subpackageLoader.js');

// 声明spriteConfig变量
let spriteConfig;
let spriteConfigDefault;

// 加载sub-clk分包并获取spriteConfig
subpackageLoader.loadSubpackage('sub-clk', () => {
  // 修复模块引用方式
  spriteConfig = require('../sub-clk/spriteConfig.js');
  // 确保获取默认导出
  spriteConfigDefault = spriteConfig.default || spriteConfig;
  console.log('sub-clk分包加载完成，spriteConfig已初始化');
});



// 绘制食材
function 绘制食材(ctx, 食材数组) {
  // 获取材料精灵图（使用图片加载器中定义的键名）
  const 精灵图 = 图片加载器.获取图片('clkSpriteSheet');

  食材数组.forEach(食材 => {
    // 确保食材名称有效
    if (!食材.名称) {
      console.error('食材名称未定义');
      return;
    }
    
    // 确保spriteConfig.materials存在
    if (!spriteConfig || !spriteConfig.materials) {
      console.error('精灵图配置错误: spriteConfig.materials未定义');
      return;
    }
    
    // 获取食材精灵图配置
    const 精灵配置 = spriteConfig.materials[食材.名称] || spriteConfig.materials['默认'] || {x: 0, y: 0, w: 64, h: 64}; // 提供默认值

    if (精灵图 && 精灵配置) {
      ctx.save();
      ctx.translate(食材.x + 食材.width / 2, 食材.y + 食材.height / 2);
      ctx.rotate(食材.旋转角度);

      // 根据切分状态绘制不同效果
      if (食材.切分状态 === 0) {
        // 绘制完整食材
        ctx.drawImage(
          精灵图,
          精灵配置.x, 精灵配置.y,
          精灵配置.w, 精灵配置.h,
          -食材.width / 2, -食材.height / 2,
          食材.width, 食材.height
        );
      } else if (食材.切分状态 === 1) {
        // 绘制被切一次的食材（左半部分）
        ctx.drawImage(
          精灵图,
          精灵配置.x, 精灵配置.y,
          精灵配置.w / 2, 精灵配置.h,
          -食材.width / 2, -食材.height / 2,
          食材.width / 2, 食材.height
        );
        // 绘制右半部分（偏移一些位置）
        ctx.drawImage(
          精灵图,
          精灵配置.x + 精灵配置.w / 2, 精灵配置.y,
          精灵配置.w / 2, 精灵配置.h,
          0, -食材.height / 2 + 10,
          食材.width / 2, 食材.height
        );
      } else if (食材.切分状态 === 2) {
        // 绘制被切两次的食材（分成四块）
        ctx.drawImage(
          精灵图,
          精灵配置.x, 精灵配置.y,
          精灵配置.w / 2, 精灵配置.h / 2,
          -食材.width / 2, -食材.height / 2,
          食材.width / 2, 食材.height / 2
        );
        ctx.drawImage(
          精灵图,
          精灵配置.x + 精灵配置.w / 2, 精灵配置.y,
          精灵配置.w / 2, 精灵配置.h / 2,
          0, -食材.height / 2,
          食材.width / 2, 食材.height / 2
        );
        ctx.drawImage(
          精灵图,
          精灵配置.x, 精灵配置.y + 精灵配置.h / 2,
          精灵配置.w / 2, 精灵配置.h / 2,
          -食材.width / 2, 0,
          食材.width / 2, 食材.height / 2
        );
        ctx.drawImage(
          精灵图,
          精灵配置.x + 精灵配置.w / 2, 精灵配置.y + 精灵配置.h / 2,
          精灵配置.w / 2, 精灵配置.h / 2,
          0, 0,
          食材.width / 2, 食材.height / 2
        );
      }

      // 如果不是正确食材，添加红色边框标记
      if (食材.正确食材 === false) {
        ctx.strokeStyle = 'red';
        ctx.lineWidth = 2;
        ctx.strokeRect(-食材.width / 2, -食材.height / 2, 食材.width, 食材.height);
      }

      ctx.restore();

      // 绘制食材名称和已切次数
      ctx.fillStyle = '#fff';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(食材.名称, 食材.x + 食材.width / 2, 食材.y - 10);

      // 绘制已切次数/需要次数
      const 数据 = require('./daodata.js').获取切菜数据();
      const 需要次数 = 数据.需要切的食材[食材.名称] || 0;
      ctx.fillText(`${食材.已切次数}/${需要次数}`, 食材.x + 食材.width / 2, 食材.y + 食材.height + 15);
    }
  });
}

// 绘制切菜轨迹
function 绘制切菜轨迹(ctx, 轨迹) {
  if (轨迹.length < 2) return;

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 0, 0, 0.8)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(轨迹[0].x, 轨迹[0].y);

  for (let i = 1; i < 轨迹.length; i++) {
    ctx.lineTo(轨迹[i].x, 轨迹[i].y);
  }

  ctx.stroke();
  ctx.restore();
}

// 绘制游戏状态
function 绘制游戏状态(ctx, canvas, 数据) {
  // 直接绘制游戏状态（不含菜板）
  绘制游戏状态不含菜板(ctx, canvas, 数据);
}

// 绘制游戏状态（不含菜板）
function 绘制游戏状态不含菜板(ctx, canvas, 数据) {
  // 绘制背景
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(0, 0, canvas.width, 20);

  // 绘制当前菜品
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px Arial';
  ctx.textAlign = 'left';
  ctx.fillText(`当前菜品: ${数据.当前菜品}`, 10, 25);

  // 绘制每种食材的进度
  const 食材列表 = Object.keys(数据.需要切的食材);
  const 进度条宽度 = canvas.width / 食材列表.length;

  食材列表.forEach((食材名, 索引) => {
    const 需要次数 = 数据.需要切的食材[食材名];
    const 已切次数 = 数据.已切的食材[食材名];
    const 进度 = 已切次数 / 需要次数;

    const x = 索引 * 进度条宽度;
    const y = canvas.height - 30;
    const width = 进度条宽度 - 5;
    const height = 20;

    // 绘制背景条
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(x, y, width, height);

    // 绘制进度条
    ctx.fillStyle = 进度 > 0.8 ? 'green' : 进度 > 0.5 ? 'yellow' : 'red';
    ctx.fillRect(x, y, width * 进度, height);

    // 绘制食材名和进度
    ctx.fillStyle = '#fff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`${食材名}: ${已切次数}/${需要次数}`, x + width / 2, y + 15);
  });
}

// 绘制切菜游戏背景
function 绘制背景(ctx, canvas) {
  const 背景图 = 图片加载器.getImage('dao.png');
  if (背景图) {
    ctx.drawImage(背景图, 0, 0, canvas.width, canvas.height);
  } else {
    // 没有背景图时绘制纯色背景
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

    ctx.restore();
  }

  // 引入切菜数据
  const 切菜数据 = require('./daodata.js').获取切菜数据();

  // 确保开煮按钮状态更新 - 恢复原始逻辑，只有得分大于0才启用
  if (切菜数据.得分 > 0 && typeof globalThis.updateCookButton === 'function') {
    globalThis.updateCookButton(true);
  } else if (typeof globalThis.updateCookButton === 'function') {
    globalThis.updateCookButton(false);
  }

  // 暴露绘制主界面切菜得分函数到全局，方便其他模块调用
  if (typeof globalThis.绘制主界面切菜得分 === 'undefined') {
    globalThis.绘制主界面切菜得分 = 绘制主界面切菜得分;
  }


// 引入事件总线
// 修复路径：从subpackages/sub-cook到code/common目录需要两级../
const 事件总线 = require('../../code/common/eventBus.js');

// 绘制切菜得分
function 绘制切菜得分(ctx, canvas) {
  try {
    // 尝试获取切菜数据和本地存储的得分
    const 切菜数据 = require('./daodata.js').获取切菜数据();
    // 修复路径：从subpackages/sub-cook到code/game目录需要两级../
    const 数据交互 = require('../../code/game/gamedata.js');
    const 本地得分 = 数据交互.读取本地存储('切菜得分') || 0;
    
    // 当得分存在时发送事件通知
    if (本地得分 > 0) {
      事件总线.emit('切菜得分已存在', {得分: 本地得分});
    }
    
    // 检查是否通过返回按钮结束游戏
    if (globalThis.通过返回按钮结束切菜游戏 === true) {
      // 直接使用本地按钮配置，不再依赖按钮系统模块
      const 切菜按钮配置 = {
        x: 0.12, 
        y: 0.7, 
        width: 0.2, 
        height: 0.15
      };
        if (切菜按钮配置) {
          const 刀X = canvas.width * 切菜按钮配置.x;
          const 刀Y = canvas.height * 切菜按钮配置.y;
          const 刀宽度 = canvas.width * 切菜按钮配置.width;
          const 刀高度 = canvas.height * 切菜按钮配置.height;
          
          ctx.save();
          ctx.font = 'bold 36px Arial';
          ctx.fillStyle = '#FFD700'; // 金色
          ctx.strokeStyle = '#000000'; // 黑色描边
          ctx.lineWidth = 1;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          // 在按钮中央显示得分
          const 文本X = 刀X + 刀宽度 / 2;
          const 文本Y = 刀Y + 刀高度 / 2;
          
          // 显示本地存储的得分
          ctx.strokeText(`得分: ${本地得分}`, 文本X, 文本Y);
          ctx.fillText(`得分: ${本地得分}`, 文本X, 文本Y);
          
          // 发送得分位置信息
          事件总线.emit('切菜得分位置', {x: 文本X, y: 文本Y});
          ctx.restore();
        
        }
    } 
  } catch (error) {
    console.error('绘制切菜得分时出错:', error);
  }
}

// 保持原有函数名称以兼容现有调用
function 绘制主界面切菜得分(ctx, canvas) {
  绘制切菜得分(ctx, canvas);
}

module.exports = {
  绘制食材,
  绘制切菜轨迹,
  绘制游戏状态,
  绘制背景,
  绘制主界面切菜得分
};
// 菜板按钮主逻辑文件
const 菜板数据 = require('./caibandata.js');
const 材料库数据 = require('../sub-clk/clkdata.js'); 
// 引入全局事件总线
const 事件总线 = require('../../code/common/eventBus.js');

// 存储得分位置信息
let 得分位置 = null;
// 标记是否需要显示食材已放置提示
let 需要显示提示 = false;
// 引入精灵图配置
const 精灵图配置 = require('../sub-clk/spriteConfig.js');
// 引入切菜数据模块
const 切菜数据模块 = require('../sub-cook/daodata.js');

// 绘制菜板（使用百分比坐标）
let 精灵图 = null;
// 标记是否已初始化
let 已初始化精灵图 = false;



// 清除菜板提示函数
function 清除提示() {
  需要显示提示 = false;
  // 确保菜板材料也被清空
  if (菜板数据 && typeof 菜板数据.清空菜板 === 'function') {
    菜板数据.清空菜板();
  }
  globalThis.需要重新渲染 = true;
  console.log('菜板提示已清除并清空菜板材料');
}

// 从材料库模块获取精灵图
function 初始化精灵图() {
  // 只初始化一次事件监听
  if (已初始化精灵图) return;
  已初始化精灵图 = true;

  // 通过事件总线请求精灵图
  事件总线.emit('请求精灵图');

  // 监听切菜得分已存在事件
  事件总线.on('切菜得分已存在', (data) => {
    需要显示提示 = true;
    globalThis.需要重新渲染 = true;
  });

  // 监听切菜得分位置事件
  事件总线.on('切菜得分位置', (data) => {
    得分位置 = data;
    globalThis.需要重新渲染 = true;
  });

  // 监听精灵图加载完成事件
  事件总线.on('精灵图加载完成', (spriteImage) => {
    精灵图 = spriteImage;
    console.log('菜板精灵图获取成功');
    globalThis.需要重新渲染 = true;
  });

  // 监听精灵图加载失败事件
  事件总线.on('精灵图加载失败', (error) => {
    console.error('菜板精灵图获取失败:', error);
  });

  // 监听材料被点击事件
  事件总线.on('材料被点击', (data) => {
    处理材料点击(data);
  });
}

// 处理材料点击事件
function 处理材料点击(data) {
  const { 材料, 点击坐标, 数量 } = data;
  console.log('菜板收到材料点击:', 材料, '数量:', 数量);

  // 调用菜板数据的方法添加材料
  if (菜板数据 && typeof 菜板数据.放置材料到菜板 === 'function') {
    菜板数据.放置材料到菜板(材料);
    console.log(`材料 ${材料} 已添加到菜板`);
    globalThis.需要重新渲染 = true;
  } else {
    console.error('菜板数据或添加材料方法未定义');
  }
}

// 绘制提示文字函数
function 绘制提示文字(ctx, canvas) {
  if (需要显示提示) {
    // 获取菜板区域
    const 菜板X = canvas.width * 菜板数据.菜板坐标.x;
    const 菜板Y = canvas.height * 菜板数据.菜板坐标.y;
    const 菜板宽度 = canvas.width * 菜板数据.菜板坐标.width;
    const 菜板高度 = canvas.height * 菜板数据.菜板坐标.height;
    
    // 在菜板上绘制黑色半透明覆盖层
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(菜板X, 菜板Y, 菜板宽度, 菜板高度);
    
    // 绘制提示文字（分为两行）
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('食材已放置在煲', 菜板X + 菜板宽度 / 2, 菜板Y + 菜板高度 / 2 - 15);
    ctx.fillText('请开始烹煮', 菜板X + 菜板宽度 / 2, 菜板Y + 菜板高度 / 2 + 15);
    ctx.restore();
  }
}

function 绘制菜板(ctx, canvas) {
  // 确保精灵图已初始化
  初始化精灵图();

  // 菜板位置和大小（使用caibandata中定义的坐标）
  // 菜板已在主背景图中绘制，此处仅计算坐标用于放置材料
  const 菜板X = canvas.width * 菜板数据.菜板坐标.x;
  const 菜板Y = canvas.height * 菜板数据.菜板坐标.y;
  const 菜板宽度 = canvas.width * 菜板数据.菜板坐标.width;
  const 菜板高度 = canvas.height * 菜板数据.菜板坐标.height

  // 如果需要显示提示，则绘制提示文字
  if (需要显示提示) {
    绘制提示文字(ctx, canvas);
  } else {
    // 2. 绘制已放置的材料
    菜板数据.菜板材料.forEach((材料对象, 索引) => {
    
    // 使用百分比计算材料在菜板上的位置
    const x = 菜板X + 菜板宽度 * 材料对象.x百分比 - 20; // 减去图标宽度的一半以居中
    const y = 菜板Y + 菜板高度 * 材料对象.y百分比 - 20; // 减去图标高度的一半以居中
    
    // 确保材料在菜板范围内
    const 图标大小 = 40;
    const 最小X = 菜板X;
    const 最大X = 菜板X + 菜板宽度 - 图标大小;
    const 最小Y = 菜板Y;
    const 最大Y = 菜板Y + 菜板高度 - 图标大小;
    
    const 最终X = Math.max(最小X, Math.min(最大X, x));
    const 最终Y = Math.max(最小Y, Math.min(最大Y, y));
    
    // 从精灵图截取材料图标
    const 精灵信息 = 精灵图配置.materials[材料对象.名称];
    if (精灵图 && 精灵信息) {
      ctx.drawImage(
        精灵图, 
        精灵信息.x, 精灵信息.y, 精灵信息.w, 精灵信息.h,
        最终X, 最终Y, 图标大小, 图标大小
      );
    } else {
      // 精灵图未加载或材料信息不存在时，显示文字
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(最终X, 最终Y, 图标大小, 图标大小);
      ctx.strokeStyle = '#ccc';
      ctx.strokeRect(最终X, 最终Y, 图标大小, 图标大小);
      ctx.fillStyle = '#666';
      ctx.font = '12px Arial';
      ctx.fillText(材料对象.名称, 最终X + 5, 最终Y + 25);
      
    }
  });
  }
}

// 获取菜板区域
function 获取菜板区域(canvas) {
  const 菜板X = canvas.width * 菜板数据.菜板坐标.x;
  const 菜板Y = canvas.height * 菜板数据.菜板坐标.y;
  const 菜板宽度 = canvas.width * 菜板数据.菜板坐标.width;
  const 菜板高度 = canvas.height * 菜板数据.菜板坐标.height;
  
  return {
    x: 菜板X,
    y: 菜板Y,
    width: 菜板宽度,
    height: 菜板高度
  };
}


// 处理菜板点击（需在主游戏触摸事件中调用）
function 处理菜板点击(x, y, canvas) {
  console.log(`菜板点击检测: x=${x}, y=${y}`);
  // 判断点击是否在菜板区域
  const 菜板X = canvas.width * 菜板数据.菜板坐标.x;
  const 菜板Y = canvas.height * 菜板数据.菜板坐标.y;
  const 菜板宽度 = canvas.width * 菜板数据.菜板坐标.width;
  const 菜板高度 = canvas.height * 菜板数据.菜板坐标.height
  
  if (x >= 菜板X && x <= 菜板X + 菜板宽度 && 
      y >= 菜板Y && y <= 菜板Y + 菜板高度) {
    // 检查是否点击了某个材料图标
    const 图标大小 = 40;
    let 点击了材料 = false;
    
    // 遍历菜板上的所有材料
    for (let i = 菜板数据.菜板材料.length - 1; i >= 0; i--) {
      const 材料对象 = 菜板数据.菜板材料[i];
      
      // 计算材料图标的实际位置
      const 材料X = 菜板X + 菜板宽度 * 材料对象.x百分比 - 图标大小 / 2;
      const 材料Y = 菜板Y + 菜板高度 * 材料对象.y百分比 - 图标大小 / 2;
      
      // 判断点击是否在材料图标范围内
      if (x >= 材料X && x <= 材料X + 图标大小 && 
          y >= 材料Y && y <= 材料Y + 图标大小) {
        // 从菜板移除材料
        const 被移除材料 = 菜板数据.从菜板移除材料(i);
        if (被移除材料) {
          // 将材料归还到材料库
          材料库数据.添加材料(被移除材料, 1);
          console.log(`材料 ${被移除材料} 已从菜板归还到材料库`);
          globalThis.需要重新渲染 = true;
          点击了材料 = true;
          break;
        }
      }
    }
    
    return 点击了材料;
  }
  return false;
}

// 导出模块方法
const 菜板逻辑 = {
  清除提示,
  处理菜板点击,
  绘制菜板,
  获取菜板区域
};

module.exports = 菜板逻辑;
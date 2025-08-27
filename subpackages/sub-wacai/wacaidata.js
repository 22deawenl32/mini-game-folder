// 食材配置列表（原始模板，用于重置时重新生成）
const 食材模板列表 = [
  {
    id: 'cauliflower',
    x: 0, y: 128,
    spriteRect: { x: 0, y: 128, w: 118, h: 118 },
    speed: 1.2,
    direction: 1,
    drop: '椰菜花',
    回收进度: 0,    // 0-1，1表示回收完成
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'onion',
    x: 124, y: 128,
    spriteRect: { x: 124, y: 128, w: 118, h: 118 },
    speed: 1.5,
    direction: -1,
    drop: '洋葱',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'carrot',
    x: 238, y: 128,
    spriteRect: { x: 238, y: 128, w: 118, h: 118 },
    speed: 1.0,
    direction: 1,
    drop: '胡罗卜',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'mushroom',
    //x: 376, y: 128,
    spriteRect: { x: 376, y: 128, w: 118, h: 118 },
    speed: 1.3,
    direction: -1,
    drop: '蘑菇',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'cabbage',
    x: 475, y: 128,
    spriteRect: { x: 475, y: 128, w: 118, h: 118 },
    speed: 0.8,
    direction: 1,
    drop: '白菜',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'greenpepper',
    x: 590, y: 128,
    spriteRect: { x: 590, y: 128, w: 118, h: 118 },
    speed: 0.9,
    direction: -1,
    drop: '青椒',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'pepper',
    x: 0, y: 252,
    spriteRect: { x: 0, y: 252, w: 118, h: 118 },
    speed: 1.1,
    direction: 1,
    drop: '胡椒粉',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'satay',
    x: 124, y: 252,
    spriteRect: { x: 124, y: 252, w: 118, h: 118 },
    speed: 1.4,
    direction: -1,
    drop: '沙茶酱',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'salt',
    x: 238, y: 252,
    spriteRect: { x: 238, y: 252, w: 118, h: 118 },
    speed: 0.7,
    direction: 1,
    drop: '盐',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'sesameoil',
    x: 376, y: 252,
    spriteRect: { x: 376, y: 252, w: 118, h: 118 },
    speed: 1.0,
    direction: -1,
    drop: '香油',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'chili',
    x: 475, y: 252,
    spriteRect: { x: 475, y: 252, w: 118, h: 118 },
    speed: 1.2,
    direction: 1,
    drop: '辣椒',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'soysauce',
    spriteRect: { x: 590, y: 252, w: 118, h: 118 },
    speed: 0.9,
    direction: -1,
    drop: '酱油',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  }
];

// 游戏运行时数据
let 食材列表 = [];
let 钩子 = null;
let 材料袋 = { 椰菜花: 0, 洋葱: 0, 胡罗卜: 0, 蘑菇: 0, 白菜: 0, 青椒: 0, 胡椒粉: 0, 沙茶酱: 0, 盐: 0, 香油: 0, 辣椒: 0, 酱油: 0 };
let 背景图 = null;
let 材料袋位置X = 0;  // 材料袋X坐标
let 材料袋位置Y = 0;  // 材料袋Y坐标
let canvasWidth = 0;
let canvasHeight = 0;
let 钩子状态 = 'swing'; // swing: 摆动, down: 下降, up: 上升
let 钩子角度 = 0;
let 钩子角速度 = 0.03; // 摆动速度
let 钩子长度 = 0;
let 钩子最大长度 = 0;
let 钩子是否抓取 = false;
let 抓取的食材 = null;

// 初始化游戏数据
function 初始化(cWidth, cHeight) {
  canvasWidth = cWidth;  // 动态存储画布宽度
  canvasHeight = cHeight; // 动态存储画布高度
  // 设置材料袋位置（用于回收动画）
  材料袋位置X = canvasWidth * 0.02 + (canvasWidth * 0.15) / 2;
  材料袋位置Y = canvasHeight * 0.85 + (canvasHeight * 0.1) / 2;
  
  // 设置钩子初始状态
  钩子 = {
    x: canvasWidth / 2, // 居中
    y: canvasHeight * 0.1, // 上方固定位置
    width: 40, // 再放大两倍（总共四倍）
    height: 200 // 再放大两倍（总共四倍）
  };
  
  钩子长度 = 0;
  钩子最大长度 = canvasHeight * 0.7; // 钩子最大长度
  钩子状态 = 'swing';
  钩子角度 = 0;
  钩子是否抓取 = false;
  抓取的食材 = null;

  // 从模板重新生成食材列表（深拷贝，避免修改原始模板）
  食材列表 = 食材模板列表.map(food => JSON.parse(JSON.stringify(food)));
  
  // 初始化食材位置和属性
  食材列表.forEach((food, index) => {
    // 随机X位置，但确保在画布内
    food.x = Math.random() * (canvasWidth * 0.8) + canvasWidth * 0.1;
    // Y位置在画布0.3~0.7范围内随机分布
    food.y = canvasHeight * 0.3 + Math.random() * (canvasHeight * 0.4);
    // 重置回收状态
    food.回收进度 = 0;
    food.回收目标X = 材料袋位置X;
    food.回收目标Y = 材料袋位置Y;
    // 清除可能存在的移动参数
    delete food.moveParams;
  });
  
  // 重置其他游戏状态
  材料袋 = { 椰菜花: 0, 洋葱: 0, 胡罗卜: 0, 蘑菇: 0, 白菜: 0, 青椒: 0, 胡椒粉: 0, 沙茶酱: 0, 盐: 0, 香油: 0, 辣椒: 0, 酱油: 0 };
}

// 完全重置游戏状态
function 重置游戏() {
  // 调用初始化函数，使用当前记录的画布尺寸重新初始化
  初始化(canvasWidth, canvasHeight);
}

// 背景图操作
function 设置背景图(img) { 背景图 = img; }
function 获取背景图() { return 背景图; }

// 数据获取
function 获取食材列表() { return 食材列表; }
function 获取钩子() { return 钩子; }
function 获取材料袋() {
  return { ...材料袋 }; // 返回深拷贝，避免直接修改原数据
}
function 获取钩子状态() { return 钩子状态; }
function 获取钩子角度() { return 钩子角度; }
function 获取钩子长度() { return 钩子长度; }
function 获取钩子最大长度() { return 钩子最大长度; }
function 获取钩子是否抓取() { return 钩子是否抓取; }
function 获取抓取的食材() { return 抓取的食材; }

// 更新钩子状态
function 更新钩子状态() {
  if (钩子状态 === 'swing') {
    // 摆动逻辑
    钩子角度 = Math.sin(Date.now() * 0.002) * Math.PI / 6; // -30° 到 30° 之间摆动
  } else if (钩子状态 === 'down') {
    // 下降逻辑
    钩子长度 += 5;
    if (钩子长度 >= 钩子最大长度) {
      钩子状态 = 'up';
    }
    // 检测是否钩到食材
    if (!钩子是否抓取) {
      检测钩子碰撞();
    }
  } else if (钩子状态 === 'up') {
    // 上升逻辑
    钩子长度 -= 5;
    if (钩子长度 <= 0) {
      钩子长度 = 0;
      钩子状态 = 'swing';
      // 如果抓取了食材，添加到材料袋
      if (钩子是否抓取 && 抓取的食材) {
        材料袋[抓取的食材.drop] += 1;
        抓取的食材.回收进度 = 0.01;
        钩子是否抓取 = false;
        抓取的食材 = null;
      }
    }
  }
}

// 检测钩子碰撞
function 检测钩子碰撞() {
  // 计算钩子末端位置（与渲染逻辑完全一致）
  // 使用负角度修正方向，确保与视觉显示一致
  const 钩子末端X = 钩子.x + Math.sin(-钩子角度) * 钩子长度;
  const 钩子末端Y = 钩子.y + Math.cos(钩子角度) * 钩子长度;

  // 检测与食材的碰撞
  食材列表.forEach(food => {
    if (food.回收进度 > 0 || 钩子是否抓取) return;

    // 使用缩小后的尺寸进行碰撞检测（与渲染逻辑一致）
    const 缩小比例 = 0.25; // 用户将图标大小从1/2改为1/4
    const 实际宽度 = food.spriteRect.w * 缩小比例;
    const 实际高度 = food.spriteRect.h * 缩小比例;
    const 食材碰撞左 = food.x;
    const 食材碰撞右 = food.x + 实际宽度;
    const 食材碰撞上 = food.y;
    const 食材碰撞下 = food.y + 实际高度;

    // 考虑钩子头部的实际尺寸和位置（与渲染逻辑一致）
    const 钩子头部宽度 = 40; // 再放大两倍（总共四倍）
    const 钩子头部高度 = 40; // 再放大两倍（总共四倍）
    const 钩子碰撞左 = 钩子末端X - 钩子头部宽度/2;
    const 钩子碰撞右 = 钩子末端X + 钩子头部宽度/2;
    const 钩子碰撞上 = 钩子末端Y - 钩子头部高度/2;
    const 钩子碰撞下 = 钩子末端Y + 钩子头部高度/2;


    if (钩子碰撞右 > 食材碰撞左 && 钩子碰撞左 < 食材碰撞右 &&
        钩子碰撞下 > 食材碰撞上 && 钩子碰撞上 < 食材碰撞下) {
      钩子是否抓取 = true;
      抓取的食材 = food;
      钩子状态 = 'up'; // 立即上升

    }
  });

  // 存储钩子末端坐标用于调试渲染
  钩子.末端X = 钩子末端X;
  钩子.末端Y = 钩子末端Y;
}

// 释放钩子
function 释放钩子() {
  if (钩子状态 === 'swing') {
    钩子状态 = 'down';
  }
}

// 更新食材位置
function 更新食材位置() {
  // 空函数，移除食材横向移动逻辑
  // 保留食材回收动画处理
  食材列表.forEach(food => {
    if (food.回收进度 > 0 && food.回收进度 < 1) {
      food.回收进度 += 0.05;
      if (food.回收进度 >= 1) {
        food.回收进度 = 1;
      }
    }
  });
}

function 重置材料袋() {
  材料袋 = { 白菜: 0, 胡萝卜: 0, 土豆: 0, 洋葱: 0, 盐: 0, 胡椒粉: 0 };
}

module.exports = {
  初始化,
  重置游戏,
  设置背景图,
  获取背景图,
  获取食材列表,
  获取钩子,
  获取材料袋,
  获取钩子状态,
  获取钩子角度,
  获取钩子长度,
  获取钩子最大长度,
  获取钩子是否抓取,
  获取抓取的食材,
  更新钩子状态,
  释放钩子,
  更新食材位置,
  重置材料袋
};
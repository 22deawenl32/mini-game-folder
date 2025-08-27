// 动物配置列表（原始模板，用于重置时重新生成）
const 动物模板列表 = [
  {
    id: 'chicken',
    x: 0, y: 0,
    spriteRect: { x: 0, y: 0, w: 62, h: 60 },
    speed: 2,
    direction: 1,
    drop: '鸡肉',
    回收进度: 0,    // 0-1，1表示回收完成
    回收目标X: 0,   // 回收目标位置（材料袋）
    回收目标Y: 0
  },
  {
    id: 'goose',
    x: 0, y: 0,
    spriteRect: { x: 77, y: 0, w: 62, h: 65 },
    speed: 1.8,
    direction: -1,
    drop: '鹅肉',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'duck',
    x: 0, y: 0,
    spriteRect: { x: 145, y: 0, w: 77, h: 65 },
    speed: 1.5,
    direction: 1,
    drop: '鸭肉',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'cow',
    x: 0, y: 0,
    spriteRect: { x: 225, y: 0, w: 62, h: 60 },
    speed: 1,
    direction: -1,
    drop: '牛肉',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'sheep',
    x: 0, y: 0,
    spriteRect: { x: 293, y: 0, w: 77, h: 65 },
    speed: 0.8,
    direction: 1,
    drop: '羊肉',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  },
  {
    id: 'pig',
    x: 0, y: 0,
    spriteRect: { x: 385, y: 0, w: 62, h: 60 },
    speed: 1.2,
    direction: -1,
    drop: '猪肉',
    回收进度: 0,
    回收目标X: 0,
    回收目标Y: 0
  }
];

// 游戏运行时数据
let 动物列表 = [];
let 子弹列表 = [];
let 材料袋 = { 鸡肉: 0, 鹅肉: 0, 鸭肉: 0, 猪肉: 0, 牛肉: 0, 羊肉: 0 };
let 背景图 = null;
let 材料袋位置X = 0;  // 材料袋X坐标
let 材料袋位置Y = 0;  // 材料袋Y坐标
let canvasWidth = 0;
let canvasHeight = 0;

// 初始化游戏数据
function 初始化(cWidth, cHeight) {
  canvasWidth = cWidth;  // 动态存储画布宽度
  canvasHeight = cHeight; // 动态存储画布高度
  // 设置材料袋位置（用于回收动画）
  材料袋位置X = canvasWidth * 0.02 + (canvasWidth * 0.15) / 2;
  材料袋位置Y = canvasHeight * 0.85 + (canvasHeight * 0.1) / 2;
  
  // 从模板重新生成动物列表（深拷贝，避免修改原始模板）
  动物列表 = 动物模板列表.map(animal => JSON.parse(JSON.stringify(animal)));
  
  // 初始化动物位置和属性
  动物列表.forEach((animal, index) => {
    animal.x = Math.random() * (canvasWidth * 0.95) + canvasWidth * 0.01;
    animal.y = canvasHeight * 0.03 + Math.floor(index / 3) * (canvasHeight * 0.12);
    // 重置血量（根据动物类型）
    const 初始血量 = 
      animal.id === 'sheep' ? 12 :               // 绵羊：12点血
      animal.id === 'cow' ? 10 :                 // 牛：10点血
      animal.id === 'pig' ? 8 :                  // 猪：8点血
      (animal.id === 'duck' || animal.id === 'goose') ? 6 :  // 鸭子和鹅：6点血
      animal.id === 'chicken' ? 3 : 2;           // 鸡：3点血，其他：2点血
      animal.hp = 初始血量;
      animal.初始血量 = 初始血量;
      animal.回收进度 = 0;
    animal.回收目标X = 材料袋位置X;
    animal.回收目标Y = 材料袋位置Y;
    // 清除可能存在的移动参数（避免重置后保留旧状态）
    delete animal.moveParams;
  });
  
  // 重置其他游戏状态
  子弹列表 = [];
  材料袋 = { 鸡肉: 0, 鹅肉: 0, 鸭肉: 0, 猪肉: 0, 牛肉: 0, 羊肉: 0 };
}

// 新增：完全重置游戏状态
function 重置游戏() {
  // 调用初始化函数，使用当前记录的画布尺寸重新初始化
  初始化(canvasWidth, canvasHeight);
}

// 背景图操作
function 设置背景图(img) { 背景图 = img; }
function 获取背景图() { return 背景图; }

// 数据获取
function 获取动物列表() { return 动物列表; }
function 获取子弹列表() { return 子弹列表; }
function 获取材料袋() {
  return { ...材料袋 }; // 返回深拷贝，避免直接修改原数据
}

// 添加子弹
function 添加子弹(子弹) {
  子弹列表.push({
    x: 子弹.x, 
    y: 子弹.y,
    目标X: 子弹.目标X, 
    目标Y: 子弹.目标Y,
    speed: 子弹.speed || 160,
    已命中: false,
    所属动物: null  // 命中的动物
  });
}

// 更新动物位置
function 更新动物位置(canvasWidth) {
  动物列表.forEach(animal => {
    // 正在回收的动物不移动
    if (animal.回收进度 > 0) return;
  });
}

// 更新子弹位置和状态（改为直射逻辑，类似飞机大战）
function 更新子弹位置() {
  // 确保画布尺寸已初始化
  if (canvasWidth === 0 || canvasHeight === 0) {
    console.error('请先初始化画布尺寸');
    return;
  }

  const 剩余子弹 = [];
  
  子弹列表.forEach(bullet => {
    if (bullet.已命中) {
      // 处理已命中的子弹（跟随动物回收）
      if (bullet.所属动物 && bullet.所属动物.回收进度 < 1) {
        const animal = bullet.所属动物;
        bullet.x = animal.x + animal.spriteRect.w / 2;
        bullet.y = animal.y + animal.spriteRect.h / 2;
        剩余子弹.push(bullet);
      }
      return;
    }
    
    // 子弹方向
    const dx = 0; // 水平不移动
    const dy = -1; // 固定向上
    const 距离 = Math.sqrt(dx * dx + dy * dy);
    
    // 计算单位向量（方向）
    const 单位X = dx / 距离;
    const 单位Y = dy / 距离;
    
    // 直线移动（保持匀速）
    bullet.x += 单位X * bullet.speed;
    bullet.y += 单位Y * bullet.speed;
    
    // 碰撞检测
    let 击中动物 = null;
    动物列表.forEach(animal => {
      if (animal.hp <= 0 || animal.回收进度 > 0 || 击中动物) return;
      
      // 扩大碰撞检测范围
      const 动物碰撞左 = animal.x - 10;
      const 动物碰撞右 = animal.x + animal.spriteRect.w + 10;
      const 动物碰撞上 = animal.y - 10;
      const 动物碰撞下 = animal.y + animal.spriteRect.h + 10;
      
      if (bullet.x > 动物碰撞左 && bullet.x < 动物碰撞右 &&
          bullet.y > 动物碰撞上 && bullet.y < 动物碰撞下) {
        击中动物 = animal;
      }
    });
    
    if (击中动物) {
      bullet.已命中 = true;
      bullet.所属动物 = 击中动物;
      击中动物.hp--;
      

      
      if (击中动物.hp <= 0) {
        击中动物.回收进度 = 0.01;
        材料袋[击中动物.drop] += 击中动物.初始血量;
  
    }
      
      剩余子弹.push(bullet);
      return;
    }
    
    // 超出画布范围则移除（扩大范围避免提前消失）
    if (bullet.x < -canvasWidth * 2 || bullet.x > canvasWidth * 2 || 
      bullet.y < -canvasHeight * 2 || bullet.y > canvasHeight * 2) {
    return; // 极大范围，确保子弹能射穿屏幕
  }
    
    剩余子弹.push(bullet);
  });
  
  子弹列表 = 剩余子弹;
  
  // 处理动物回收动画
  动物列表.forEach(animal => {
    if (animal.回收进度 > 0 && animal.回收进度 < 1) {
      animal.回收进度 += 0.05;
      if (animal.回收进度 >= 1) {
        animal.回收进度 = 1;
      }
    }
  });
}

function 重置材料袋() {
  材料袋 = { 鸡肉: 0, 鹅肉: 0, 鸭肉: 0, 猪肉: 0, 牛肉: 0, 羊肉: 0 };
}
module.exports = {
  初始化,
  重置游戏,  // 新增导出重置函数
  设置背景图,
  获取背景图,
  获取动物列表,
  获取子弹列表,
  获取材料袋,
  添加子弹,
  更新动物位置,
  更新子弹位置,
  重置材料袋
};

// 菜品精灵图配置文件
// code/cpmj/dishSpriteConfig.js

const dishConfig = {
  // 精灵图主文件
  spriteSheet: 'images/dishes_spritesheet.png',
  // 菜品在精灵图中的位置和尺寸配置
  dishes: {
    '鸡汁大包': { x: 0, y: 0, width: 85, height: 100 },
    '鲜肉大饼': { x: 85, y: 0, width: 95, height: 100 },
    '牛肉面': { x: 200, y: 0, width: 100, height: 100 },
    '羊肉串': { x: 300, y: 0, width: 100, height: 100 },
    '宫保鸡丁': { x: 0, y: 130, width: 85, height: 100 },
    '红烧黄鱼': { x: 85, y: 130, width: 95, height: 100 },
    '烧鸡': { x: 200, y: 130, width: 100, height: 100 },
    '烤鸭': { x: 300, y: 130, width: 100, height: 100 },
    '白玉鱼汤': { x: 0, y: 260, width: 85, height: 100 },
    '小炒肉': { x: 85, y: 260, width: 95, height: 100 },
    '八宝鸭': { x: 200, y: 260, width: 100, height: 100 },
    '混丸': { x: 300, y: 260, width: 100, height: 100 },
    '炸鸡腿': { x: 0, y: 390, width: 85, height: 100 },
    '关东煮': { x: 85, y: 390, width: 95, height: 100 },
    '黄油蟹': { x: 200, y: 390, width: 100, height: 100 },
    '冬阴功': { x: 300, y: 390, width: 100, height: 100 },
    '塔可': { x: 0, y: 420, width: 85, height: 100 },
    '煋炎牛排': { x: 85, y: 420, width: 95, height: 100 },
    '彩虹包': { x: 200, y: 420, width: 100, height: 100 },
    '烧鹅': { x: 300, y: 420, width: 100, height: 100 },
    '海晶虾饺': { x: 0, y: 550, width: 85, height: 100 },
    '油闷大虾': { x: 85, y: 550, width: 95, height: 100 },
    '消愁饭': { x: 200, y: 550, width: 100, height: 100 },
    '烤羊排': { x: 300, y: 550, width: 100, height: 100 },
    '部队锅': { x: 0, y: 680, width: 100, height: 100 },
    '高楼堡': { x: 85, y: 680, width: 100, height: 100 },
    '海霸蟹': { x: 200, y: 680, width: 85, height: 100 },
    '开心蟹卖': { x: 300, y: 680, width: 95, height: 100 },
    '红烧排骨': { x: 0, y: 810, width: 100, height: 100 },
    '佛跳墙': { x: 85, y: 810, width: 100, height: 100 },
    '青春卷': { x: 200, y: 810, width: 85, height: 100 },
    '鱼蛋盒': { x: 300, y: 810, width: 95, height: 100 },
    '海鲜炒饭': { x: 0, y: 940, width: 100, height: 100 },
    '瀑布披萨': { x: 350, y: 0, width: 100, height: 100 },
    '叠罗汉': { x: 450, y: 0, width: 85, height: 100 },
    '鱼跃地狱': { x: 580, y: 0, width: 95, height: 100 },
    '海洋团聚': { x: 710, y: 0, width: 100, height: 100 },
    '宝藏盲盒': { x: 830, y: 0, width: 100, height: 100 },
    '火箭包': { x: 350, y: 130, width: 85, height: 100 },
    '开心到爆': { x: 455, y: 130, width: 95, height: 100 },
    '龙泉鲜火': { x: 580, y: 130, width: 100, height: 100 },
    '宇宙披萨': { x: 710, y: 130, width: 100, height: 100 },
    '悠洋寿船': { x: 830, y: 130, width: 85, height: 100 },
    '彩虹宝塔': { x: 350, y: 260, width: 95, height: 100 },
    '垃圾': { x: 960, y: 0, width: 85, height: 100 }, // 统一垃圾图片坐标为x: 960, y: 0
    '龙虾炎狱': { x: 950, y: 130, width: 95, height: 100 }
  },
  
  // 根据菜品名称获取配置
  getDishConfig: function(dishName) {
    return this.dishes[dishName] || null;
  }
};

module.exports = dishConfig;
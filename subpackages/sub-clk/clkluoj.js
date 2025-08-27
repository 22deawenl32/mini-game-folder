// 材料库主逻辑文件
// 整合数据和渲染逻辑

// 导入数据逻辑
const 材料库数据 = require('./clkdata.js');
// 导入渲染逻辑
const 材料库渲染 = require('./clkysxr.js');
// 导入配置
const spriteConfig = require('./spriteConfig.js');

// 主逻辑对象
const clkLogic = {
  // 初始化材料库
  初始化: function() {
    console.log('材料库主逻辑初始化');
    // 初始化图片资源
    材料库渲染.初始化图片();
  },

  // 获取材料数量
  获取材料数量: function(材料名) {
    return 材料库数据.材料库数据[材料名] || 0;
  },

  // 添加材料
  添加材料: function(材料名, 数量) {
    材料库数据.添加材料(材料名, 数量);
  },

  // 减少材料
  减少材料: function(材料名, 数量) {
    return 材料库数据.减少材料(材料名, 数量);
  },

  // 检查材料是否足够
  检查材料是否足够: function(所需材料) {
    for (const 材料名 in 所需材料) {
      if (this.获取材料数量(材料名) < 所需材料[材料名]) {
        return false;
      }
    }
    return true;
  },

  // 绘制材料库界面
  绘制材料库界面: function(ctx, canvas) {
    材料库渲染.绘制材料库弹窗(ctx, canvas);
  }
};

module.exports = clkLogic;
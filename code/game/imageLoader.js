// 定义图片缓存变量
const 图片缓存 = {};
const 加载中图片 = new Set();

// 初始化加载必要图片（主背景图和精灵图）
async function 加载所有图片() {
  return new Promise((resolve) => {
    // 引入精灵图配置
    // 修复路径：从subpackages目录加载模块
    // 修复模块引用方式
const spriteConfig = require('../../subpackages/sub-clk/spriteConfig.js');
// 确保获取默认导出
const spriteConfigDefault = spriteConfig.default || spriteConfig;
    const dishSpriteConfig = require('../../subpackages/sub-dish-core/dishSpriteConfig.js');
    
    const 必要图片 = {
      bg: 'images/bg.png', // 背景图（含5个待制圆框）
      clkSpriteSheet: spriteConfig.spriteSheet, // 材料精灵图
      clkBg: spriteConfig.clkBg, // 菜板背景图
      dishes_spritesheet: dishSpriteConfig.spriteSheet // 菜品精灵图
    };
    
    // 确保路径格式一致
    Object.keys(必要图片).forEach(key => {
      if (必要图片[key].startsWith('./images/')) {
        必要图片[key] = 必要图片[key].replace('./images/', 'images/');
      } else if (必要图片[key].startsWith('code/')) {
        必要图片[key] = 必要图片[key].replace('code/', '');
      }
    });
    
    const 加载任务 = Object.entries(必要图片).map(([key, path]) => 
      加载单张图片(key, path)
    );
    
    // 使用Promise.all处理所有加载任务
    Promise.all(加载任务).then(() => {
      globalThis.已加载图片 = 图片缓存;
      resolve();
    }).catch(err => {
      console.error('图片加载出错:', err);
      resolve(); // 即使出错也继续执行
    });
  });
}

// 加载单张图片（带缓存和错误处理）
async function 加载单张图片(key, path) {
  return new Promise((resolve, reject) => {
    if (图片缓存[key]) {
      resolve(true);
      return;
    }
    if (加载中图片.has(key)) {
      const 监听加载 = setInterval(() => {
        if (图片缓存[key] || 图片缓存[key] === null) {
          clearInterval(监听加载);
          resolve(图片缓存[key]!== null);
        }
      }, 100);
      return;
    }
    加载中图片.add(key);
    const img = wx.createImage();
    img.src = path;
    img.onload = () => {
      图片缓存[key] = img;
      加载中图片.delete(key);
      resolve(true);
    };
    img.onerror = (err) => {
      console.error(`图片加载失败: ${key} (${path})`, err);
      图片缓存[key] = null;
      加载中图片.delete(key);
      reject(err);
    };
  });
}

// 检查图片是否加载
function 图片是否加载(key) {
  return 图片缓存[key]!== undefined;
}

// 获取图片
function 获取图片(key) {
  return 图片缓存[key] || null;
}

module.exports = {
  加载所有图片,
  加载单张图片,
  图片是否加载,
  获取图片,
  图片缓存
};
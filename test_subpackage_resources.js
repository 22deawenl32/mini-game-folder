// 微信小程序分包资源加载测试
console.log('===== 分包资源加载测试开始 =====');

// 测试分包图片加载
function testSubpackageImages() {
  console.log('测试分包图片加载...');
  
  const imagePaths = [
    {
      name: '背景图',
      path: '/subpackages/sub-shejigame/images/shejibg.png',
      type: '绝对路径'
    },
    {
      name: '背景图',
      path: 'subpackages/sub-shejigame/images/shejibg.png',
      type: '相对路径'
    },
    {
      name: '厨师图',
      path: '/subpackages/sub-shejigame/images/chushi.png',
      type: '绝对路径'
    },
    {
      name: '厨师图',
      path: 'subpackages/sub-shejigame/images/chushi.png',
      type: '相对路径'
    },
    {
      name: '精灵图',
      path: '/subpackages/sub-shejigame/images/animals.png',
      type: '绝对路径'
    },
    {
      name: '子弹图',
      path: '/subpackages/sub-shejigame/images/dao.png',
      type: '绝对路径'
    }
  ];

  imagePaths.forEach(item => {
    console.log(`正在加载${item.name} (${item.type}): ${item.path}`);
    
    // 使用微信小程序API加载图片
    wx.getImageInfo({
      src: item.path,
      success: function(res) {
        console.log(`${item.name} (${item.type})加载成功:`, res);
      },
      fail: function(err) {
        console.error(`${item.name} (${item.type})加载失败:`, err);
      },
      complete: function() {
        console.log(`${item.name} (${item.type})加载完成`);
      }
    });
  });
}

// 测试分包配置
function testSubpackageConfig() {
  console.log('测试分包配置...');
  
  try {
    // 读取game.json配置
    const gameConfig = require('./game.json');
    console.log('game.json配置:', gameConfig);
    
    // 查找shejigame分包配置
    const shejigamePackage = gameConfig.subpackages.find(pkg => pkg.name === 'sub-shejigame');
    if (shejigamePackage) {
      console.log('找到shejigame分包配置:', shejigamePackage);
    } else {
      console.error('未找到shejigame分包配置');
    }
  } catch (err) {
    console.error('读取配置失败:', err);
  }
}

// 测试分包预加载
function testSubpackagePreload() {
  console.log('测试分包预加载...');
  
  wx.loadSubpackage({
    name: 'sub-shejigame',
    success: function(res) {
      console.log('分包预加载成功:', res);
      // 预加载成功后再测试图片加载
      setTimeout(testSubpackageImages, 500);
    },
    fail: function(err) {
      console.error('分包预加载失败:', err);
    },
    complete: function() {
      console.log('分包预加载完成');
    }
  });
}

// 先测试配置，再预加载分包，最后测试图片加载
setTimeout(() => {
  testSubpackageConfig();
  setTimeout(testSubpackagePreload, 1000);
}, 500);

console.log('===== 测试脚本已启动，请查看控制台输出 =====');
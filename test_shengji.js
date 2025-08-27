// 测试shengji.js模块导出

// 模拟微信小程序API和依赖
if (typeof wx === 'undefined') {
  global.wx = {
    loadSubpackage: function(options) {
      console.log(`[模拟] 加载分包: ${options.name}`);
      // 模拟分包加载成功
      setTimeout(() => {
        options.success && options.success({ status: 'success' });
      }, 500);
    },
    showToast: function() {},
    showModal: function() {}
  };
  global.globalThis = global;
}

// 模拟数据交互模块
const 数据交互 = {
  读取本地存储: function(key) {
    return { '店铺等级': 1, '金钱': 1000 }[key];
  },
  写入本地存储: function() {}
};

// 模拟cpmjluoj.js模块
const mockCpmjLogic = {
  getLevel1Dishes: function() {
    return [
      { 状态: 'unlocked', 熟练度: 100 },
      { 状态: 'unlocked', 熟练度: 100 },
      { 状态: 'unlocked', 熟练度: 100 },
      { 状态: 'unlocked', 熟练度: 100 }
    ];
  }
};

// 验证文件路径
const fs = require('fs');
const path = require('path');
const shengjiPath = path.resolve('./code/cantingshengji/shengji.js');
console.log('当前工作目录:', process.cwd());
console.log('shengji.js绝对路径:', shengjiPath);

// 检查文件是否存在
if (fs.existsSync(shengjiPath)) {
  console.log('✅ shengji.js文件存在');
  // 检查文件内容
  const fileContent = fs.readFileSync(shengjiPath, 'utf8');
  console.log('shengji.js文件内容预览:', fileContent.substring(0, 200));
} else {
  console.error('❌ shengji.js文件不存在');
  process.exit(1);
}

// 模拟require，使cpmjluoj.js返回mock对象
const originalRequire = require;
const customRequire = function(path) {
  if (path.includes('cpmjluoj.js')) {
    console.log('[模拟] 加载cpmjluoj.js模块');
    return mockCpmjLogic;
  } else if (path.includes('gamedata.js')) {
    return 数据交互;
  }
  return originalRequire(path);
};

// 保留resolve方法
customRequire.resolve = originalRequire.resolve;
require = customRequire;

// 简化测试：直接检查模块导出
try {
  // 导入shengji模块
  const shengji = require('./code/cantingshengji/shengji.js');
  console.log('成功导入shengji模块');
  
  // 输出所有导出的方法
  const exportedMethods = Object.keys(shengji);
  console.log('导出的方法数量:', exportedMethods.length);
  console.log('导出的方法列表:', exportedMethods.join(', '));
  
  // 重点检查ensureCpmjLoaded方法
  if (shengji.ensureCpmjLoaded) {
    console.log('✅ ensureCpmjLoaded方法存在');
    console.log('方法类型:', typeof shengji.ensureCpmjLoaded);
  } else {
    console.error('❌ ensureCpmjLoaded方法不存在');
  }
} catch (error) {
  console.error('❌ 导入失败:', error.message);
}
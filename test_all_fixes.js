// 综合测试文件 - 验证所有修复

// 注意：在微信小程序环境中运行，不需要引入Node.js的fs和path模块
// 模拟微信小程序API，以便在Node.js环境中运行测试
if (typeof wx === 'undefined') {
  global.wx = {
    loadSubpackage: function(options) {
      console.log(`[模拟] 加载分包: ${options.name}`);
      // 模拟分包加载成功
      setTimeout(() => {
        options.success && options.success({ status: 'success' });
      }, 500);
    },
    getStorageSync: function(key) {
      console.log(`[模拟] 获取本地存储: ${key}`);
      return null;
    },
    setStorageSync: function(key, value) {
      console.log(`[模拟] 设置本地存储: ${key} = ${value}`);
    }
  };
  global.globalThis = global;
}

console.log('开始综合测试所有修复...');

// 测试1: 检查gameann.js中的cpmj逻辑是否加载成功
console.log('\n测试1: 检查gameann.js中的cpmj逻辑是否加载成功');

// 使用gameann模块提供的waitForCpmjLoaded方法
console.log('开始测试gameann.js中的cpmj逻辑加载...');

try {
  // 调整路径格式以适应微信小程序环境
const gameann = require('code/game/gameann.js');
  if (gameann && gameann.waitForCpmjLoaded) {
    gameann.waitForCpmjLoaded()
      .then((cpmjLogic) => {
        console.log('✅ gameann.js中的cpmj逻辑加载成功');
        console.log('cpmj逻辑方法:', Object.keys(cpmjLogic || {}));
      })
      .catch((error) => {
        console.error('❌ gameann.js中的cpmj逻辑未加载成功:', error.message);
      });
  } else {
    console.error('❌ gameann模块或waitForCpmjLoaded方法不存在');
  }
} catch (error) {
  console.error('❌ 测试执行失败:', error.message);
}

// 测试2: 检查shengji.js中的cpmj逻辑是否加载成功
console.log('\n测试2: 检查shengji.js中的cpmj逻辑是否加载成功');

try {
  const shengji = require('./code/cantingshengji/shengji.js');
  if (shengji && shengji.ensureCpmjLoaded) {
    shengji.ensureCpmjLoaded()
      .then((cpmjLogic) => {
        console.log('✅ shengji.js中的cpmj逻辑加载成功');
        console.log('cpmj逻辑方法:', Object.keys(cpmjLogic || {}));
      })
      .catch((error) => {
        console.error('❌ shengji.js中的cpmj逻辑未加载成功:', error.message);
      });
  } else {
    console.error('❌ shengji模块或ensureCpmjLoaded方法不存在');
  }
} catch (error) {
  console.error('❌ 测试2执行失败:', error.message);
}

// 测试3: 检查clkdata.js中的数据交互是否正常
console.log('\n测试3: 检查clkdata.js中的数据交互是否正常');
setTimeout(() => {
  console.log('test_all_fixes.js: 开始加载sub-clk分包...');
  wx.loadSubpackage({
    name: 'sub-clk',
    success: (res) => {
      console.log('test_all_fixes.js: sub-clk分包加载成功:', res);
      try {
        const clkdata = require('./subpackages/sub-clk/clkdata.js');
        console.log('✅ 成功导入clkdata.js');
        console.log('clkdata方法:', Object.keys(clkdata));
        // 测试添加材料
        if (clkdata.添加材料) {
          clkdata.添加材料('鸡肉', 5);
          console.log('✅ 成功调用添加材料方法');
        } else {
          console.error('❌ clkdata.js中未找到添加材料方法');
        }
      } catch (error) {
        console.error('❌ 导入clkdata.js失败:', error.message);
        console.error('错误堆栈:', error.stack);
      }
    },
    fail: (err) => {
      console.error('test_all_fixes.js: sub-clk分包加载失败:', err);
    }
  });
}, 5000);

// 测试4: 检查跨分包引用是否正常
console.log('\n测试4: 检查跨分包引用是否正常');
setTimeout(() => {
  // caibanluoj.js依赖sub-clk和sub-cook分包，确保它们已加载
  console.log('test_all_fixes.js: 开始加载sub-clk分包...');
  wx.loadSubpackage({
    name: 'sub-clk',
    success: (res) => {
      console.log('test_all_fixes.js: sub-clk分包加载成功:', res);
      console.log('test_all_fixes.js: 开始加载sub-cook分包...');
      wx.loadSubpackage({
        name: 'sub-cook',
        success: (res) => {
          console.log('test_all_fixes.js: sub-cook分包加载成功:', res);
          console.log('test_all_fixes.js: 开始加载sub-caiban分包...');
          wx.loadSubpackage({
            name: 'sub-caiban',
            success: (res) => {
              console.log('test_all_fixes.js: sub-caiban分包加载成功:', res);
              try {
                const caibanluoj = require('./subpackages/sub-caiban/caibanluoj.js');
                console.log('✅ 成功导入caibanluoj.js');
                console.log('caibanluoj方法:', Object.getOwnPropertyNames(caibanluoj).filter(prop => typeof caibanluoj[prop] === 'function'));
              } catch (error) {
                console.error('❌ 导入caibanluoj.js失败:', error.message);
                console.error('错误堆栈:', error.stack);
              }
            },
            fail: (err) => {
              console.error('test_all_fixes.js: sub-caiban分包加载失败:', err);
            }
          });
        },
        fail: (err) => {
          console.error('test_all_fixes.js: sub-cook分包加载失败:', err);
        }
      });
    },
    fail: (err) => {
      console.error('test_all_fixes.js: sub-clk分包加载失败:', err);
    }
  });
}, 6000);

console.log('\n测试将在10秒内完成，请查看控制台输出...');

// 导出测试对象，便于其他地方引用
module.exports = {
  runTests: function() {
    console.log('手动触发测试运行');
  }
};
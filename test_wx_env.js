// 微信小程序环境测试文件
// 这个文件不依赖Node.js模块，专为微信小程序环境设计

// 模拟微信小程序API（如果在非小程序环境运行）
if (typeof wx === 'undefined') {
  console.warn('在非微信小程序环境运行，正在模拟必要API...');
  global.wx = {
    loadSubpackage: function(options) {
      console.log(`[模拟] 加载分包: ${options.name}`);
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

console.log('开始微信小程序环境测试...');

// 测试1: 检查gameann.js中的cpmj逻辑是否加载成功
console.log('\n测试1: 检查gameann.js中的cpmj逻辑是否加载成功');
setTimeout(() => {
  try {
    // 在微信小程序中，使用相对路径引入模块
    const gameann = require('./code/game/gameann.js');
    if (gameann && gameann.cpmj逻辑) {
      console.log('✅ gameann.js中的cpmj逻辑加载成功');
      console.log('cpmj逻辑方法:', Object.keys(gameann.cpmj逻辑));
    } else {
      console.error('❌ gameann.js中的cpmj逻辑未加载成功');
    }
  } catch (error) {
    console.error('❌ 测试1执行失败:', error.message);
  }
}, 1000);

// 测试2: 检查gameysxr.js是否正确使用appState中的isBusinessOpen
console.log('\n测试2: 检查gameysxr.js是否正确使用appState中的isBusinessOpen');
setTimeout(() => {
  try {
    const appState = require('./code/game/appState.js');
    const gameysxr = require('./code/game/gameysxr.js');
    
    console.log('appState是否提供getIsBusinessOpen方法:', typeof appState.getIsBusinessOpen === 'function');
    console.log('当前营业状态:', appState.getIsBusinessOpen());
    
    // 尝试调用gameysxr中使用isBusinessOpen的函数
    if (gameysxr.绘制营业状态文本) {
      console.log('✅ 调用gameysxr.绘制营业状态文本函数');
      // 传入模拟参数
      gameysxr.绘制营业状态文本({ fillText: () => {}, measureText: () => ({ width: 100 }) });
    } else {
      console.error('❌ gameysxr.js中未找到绘制营业状态文本函数');
    }
  } catch (error) {
    console.error('❌ 测试2执行失败:', error.message);
  }
}, 2000);

// 测试3: 检查分包加载和跨分包引用
console.log('\n测试3: 检查分包加载和跨分包引用');
setTimeout(() => {
  wx.loadSubpackage({
    name: 'sub-dish-core',
    success: (res) => {
      console.log('sub-dish-core分包加载成功:', res);
      try {
        const cpmjdata = require('./subpackages/sub-dish-core/cpmjdata.js');
        console.log('✅ 成功导入cpmjdata.js');
        console.log('cpmjdata属性:', Object.keys(cpmjdata));
      } catch (error) {
        console.error('❌ 导入cpmjdata.js失败:', error.message);
      }
    },
    fail: (err) => {
      console.error('sub-dish-core分包加载失败:', err);
    }
  });
}, 3000);

console.log('\n测试将在5秒内完成，请查看控制台输出...');
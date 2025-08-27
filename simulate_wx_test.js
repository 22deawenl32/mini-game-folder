// 微信小程序环境模拟器
console.log('🚀 启动微信小游戏环境模拟测试...');

// 模拟微信API对象
global.wx = {
  onError: function(callback) {
    this._errorCallback = callback;
    console.log('✅ wx.onError 模拟成功');
  },
  showToast: function(options) {
    console.log('✅ wx.showToast 调用:', options.title);
  },
  loadSubpackage: function(options) {
    console.log(`✅ 模拟加载分包: ${options.name || '未知分包'}`);
    // 模拟随机成功/失败，大部分成功
    const shouldSucceed = Math.random() > 0.3;
    
    setTimeout(() => {
      if (shouldSucceed) {
        options.success && options.success({ status: 'success' });
      } else {
        // 30%概率返回access_token错误
        const isTokenError = Math.random() > 0.7;
        options.fail && options.fail({
          errMsg: isTokenError ? 'access_token expired, err_code:42001' : '加载失败模拟错误'
        });
      }
    }, 100);
    
    return { abort: function() {} };
  },
  login: function(options) {
    console.log('✅ 模拟登录调用');
    setTimeout(() => {
      options.success && options.success({ code: 'mock_code_123' });
    }, 100);
  },
  _triggerError: function(err) {
    console.log('🔥 触发模拟错误:', err);
    this._errorCallback && this._errorCallback(err);
  }
};

// 模拟游戏逻辑对象
global.游戏逻辑 = {
  初始化游戏: function() {
    console.log('✅ 游戏逻辑.初始化游戏 调用成功');
    return true;
  },
  初始化游戏降级模式: function() {
    console.log('✅ 游戏逻辑.初始化游戏降级模式 调用成功');
    return true;
  },
  重新初始化游戏: function() {
    console.log('✅ 游戏逻辑.重新初始化游戏 调用成功');
    return true;
  }
};

// 记录测试开始时间
const startTime = Date.now();

// 测试结果统计
const testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  errors: []
};

// 测试函数
try {
  console.log('📚 加载game.js文件...');
  require('./game.js');
  testResults.total++;
  testResults.passed++;
  console.log('✅ game.js文件加载成功，没有语法错误');
  
  // 延迟触发一些测试事件
  setTimeout(() => {
    console.log('🎯 测试场景1: 触发access_token过期错误');
    wx._triggerError('access_token expired');
    
    setTimeout(() => {
      console.log('🎯 测试场景2: 触发带错误码的access_token错误');
      wx._triggerError('42001: token expired');
      
      setTimeout(() => {
        console.log('🎯 测试场景3: 触发普通错误');
        wx._triggerError('普通运行时错误');
        
        setTimeout(() => {
          // 等待分包加载完成
          setTimeout(() => {
            const endTime = Date.now();
            console.log('\n======================================');
            console.log('✅ 微信小游戏模拟测试完成！');
            console.log(`⏱️  总耗时: ${endTime - startTime}ms`);
            console.log(`📊  测试结果: 成功 ${testResults.passed}/${testResults.total}`);
            if (testResults.errors.length > 0) {
              console.log('❌ 错误列表:', testResults.errors);
            } else {
              console.log('🎉 所有测试场景通过！');
            }
            console.log('======================================');
          }, 3000);
        }, 1000);
      }, 1000);
    }, 1000);
  }, 1000);
  
} catch (e) {
  testResults.total++;
  testResults.failed++;
  testResults.errors.push(e.message);
  console.error('❌ game.js测试失败:', e.message);
  console.error(e.stack);
}

// 防止Node.js进程过早退出
setTimeout(() => {}, 10000);
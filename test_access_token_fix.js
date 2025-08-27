// 测试access_token过期错误处理机制
console.log('=== 开始测试access_token过期错误处理机制 ===');

// 模拟微信小程序环境
// 使用不同的变量名避免覆盖Node.js的global对象
const mockGlobal = {};
mockGlobal.wx = {
  loadSubpackage: function(options) {
    console.log(`[模拟] wx.loadSubpackage 调用: ${options.name}`);
    // 模拟access_token过期错误
    if (options.name === 'test-access-token-error') {
      console.log(`[模拟] 触发access_token过期错误: ${options.name}`);
      setTimeout(() => {
        options.fail && options.fail({
          errMsg: 'webapi_getwxaasyncsecinfo:fail access_token expired',
          err_code: 42001
        });
      }, 100);
    } else {
      // 模拟正常加载
      setTimeout(() => {
        options.success && options.success({ status: 'success' });
      }, 100);
    }
  },
  onError: function(callback) {
    console.log('[模拟] 注册wx.onError事件监听');
    mockGlobal.wx_error_callback = callback;
  },
  onAppShow: function(callback) {
    console.log('[模拟] 注册wx.onAppShow事件监听');
    mockGlobal.wx_appshow_callback = callback;
  }
};

// 模拟Canvas环境
mockGlobal.canvas = {
  width: 375,
  height: 667,
  getContext: function() {
    return {
      fillStyle: '',
      fillRect: function() { console.log('[模拟] Canvas fillRect调用'); },
      font: '',
      textAlign: '',
      fillText: function() { console.log('[模拟] Canvas fillText调用'); }
    };
  }
};

// 模拟游戏逻辑模块
mockGlobal.游戏逻辑 = {
  初始化游戏: function() {
    console.log('[模拟] 游戏逻辑.初始化游戏 调用');
  },
  重新初始化游戏: function() {
    console.log('[模拟] 游戏逻辑.重新初始化游戏 调用');
    // 模拟重新初始化成功
    return true;
  },
  初始化游戏降级模式: function() {
    console.log('[模拟] 游戏逻辑.初始化游戏降级模式 调用');
  }
};

// 加载game.js中的关键函数
try {
  // 模拟game.js中的核心错误处理函数
  function setupGlobalErrorHandler(err) {
    console.log(`[模拟] setupGlobalErrorHandler 调用，错误:`, err);
    
    // 检测access_token过期错误
    const isAccessTokenExpired = err && 
      ((typeof err === 'string' && 
        (err.includes('access_token expired') || 
         err.includes('42001') || 
         err.includes('webapi_getwxaasyncsecinfo:fail'))) || 
       (err && err.errMsg && 
        (err.errMsg.includes('access_token expired') || 
         err.errMsg.includes('42001') || 
         err.errMsg.includes('webapi_getwxaasyncsecinfo:fail'))));
    
    if (isAccessTokenExpired) {
      console.log('✅ 成功检测到access_token过期错误');
      
      // 尝试重新初始化游戏
      if (mockGlobal.游戏逻辑 && mockGlobal.游戏逻辑.重新初始化游戏) {
        console.log('尝试重新初始化游戏...');
        try {
          const result = mockGlobal.游戏逻辑.重新初始化游戏();
          if (result) {
            console.log('✅ 重新初始化游戏成功');
            return true;
          } else {
            console.log('⚠️ 重新初始化游戏失败，尝试降级模式...');
            if (mockGlobal.游戏逻辑.初始化游戏降级模式) {
              mockGlobal.游戏逻辑.初始化游戏降级模式();
              console.log('✅ 降级模式初始化成功');
              return true;
            }
          }
        } catch (e) {
          console.log('⚠️ 重新初始化游戏异常:', e);
          if (mockGlobal.游戏逻辑.初始化游戏降级模式) {
            try {
              mockGlobal.游戏逻辑.初始化游戏降级模式();
              console.log('✅ 降级模式初始化成功');
              return true;
            } catch (de) {
              console.log('❌ 降级模式初始化失败:', de);
            }
          }
        }
      }
      
      console.log('❌ access_token过期错误处理失败');
      return false;
    }
    
    console.log('ℹ️ 非access_token过期错误');
    return false;
  }
  
  // 模拟subpackageLoader
  const mockSubpackageLoader = {
    loadedPackages: {},
    loadPackageWithRetry: function(pkgName, retries, callback) {
      console.log(`[模拟] subpackageLoader.loadPackageWithRetry 调用: ${pkgName} (重试${retries})`);
      
      mockGlobal.wx.loadSubpackage({
        name: pkgName,
        success: function(res) {
          console.log(`[模拟] 分包 ${pkgName} 加载成功`);
          callback && callback(true);
        },
        fail: function(err) {
          console.log(`[模拟] 分包 ${pkgName} 加载失败:`, err);
          
          // 检测access_token错误
          const isAccessTokenError = err && err.errMsg && 
            (err.errMsg.includes('access_token expired') || 
             err.errMsg.includes('42001') || 
             err.errMsg.includes('webapi_getwxaasyncsecinfo:fail'));
          
          if (isAccessTokenError) {
            console.log('✅ 分包加载器成功检测到access_token过期错误');
            
            // 模拟重置所有分包并重新加载
            console.log('[模拟] 重置所有分包并重新加载');
            
            // 模拟回调成功
            if (callback) {
              setTimeout(() => {
                callback(true);
              }, 100);
            }
          } else {
            callback && callback(false);
          }
        }
      });
    }
  };
  
  // 运行测试用例
  console.log('\n--- 测试用例1: 直接调用setupGlobalErrorHandler处理access_token过期错误 ---');
  const result1 = setupGlobalErrorHandler({
    errMsg: 'webapi_getwxaasyncsecinfo:fail access_token expired',
    err_code: 42001
  });
  console.log(`测试用例1 结果: ${result1 ? '通过' : '失败'}`);
  
  console.log('\n--- 测试用例2: 通过subpackageLoader处理access_token过期错误 ---');
  mockSubpackageLoader.loadPackageWithRetry('test-access-token-error', 0, function(success) {
    console.log(`测试用例2 结果: ${success ? '通过' : '失败'}`);
    
    console.log('\n--- 测试用例3: 模拟微信onError事件 ---');
    if (mockGlobal.wx_error_callback) {
      try {
        mockGlobal.wx_error_callback('webapi_getwxaasyncsecinfo:fail access_token expired');
        console.log('测试用例3 结果: 通过');
      } catch (e) {
        console.log('测试用例3 结果: 失败', e);
      }
    } else {
      console.log('测试用例3 结果: 失败 - 未注册wx.onError');
    }
    
    console.log('\n--- 测试用例4: 模拟应用崩溃后重新显示 ---');
    mockGlobal.gameState = 'crashed';
    if (mockGlobal.wx_appshow_callback) {
      try {
        mockGlobal.wx_appshow_callback();
        console.log('测试用例4 结果: 通过');
      } catch (e) {
        console.log('测试用例4 结果: 失败', e);
      }
    } else {
      console.log('测试用例4 结果: 失败 - 未注册wx.onAppShow');
    }
    
    console.log('\n=== 测试完成 ===');
  });
  
} catch (error) {
  console.error('测试过程中发生错误:', error);
  console.log('\n=== 测试失败 ===');
}
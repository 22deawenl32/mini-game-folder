// access_token过期错误处理测试脚本
console.log('=== 开始测试access_token过期错误处理机制 ===');

// 模拟游戏逻辑对象
const mockGameLogic = {
  重新初始化游戏: function() {
    console.log('[模拟] 游戏逻辑.重新初始化游戏 被调用');
    return true; // 模拟成功
  },
  初始化游戏降级模式: function() {
    console.log('[模拟] 游戏逻辑.初始化游戏降级模式 被调用');
  }
};

// 设置全局环境
globalThis.游戏逻辑 = mockGameLogic;

// 模拟canvas和ctx
globalThis.canvas = {
  width: 375,
  height: 667,
  getContext: function() {
    return {
      clearRect: function() {},
      fillStyle: '',
      fillRect: function() {},
      font: '',
      textAlign: '',
      fillText: function() {}
    };
  }
};

// 从game.js文件中提取setupGlobalErrorHandler函数
function setupGlobalErrorHandler(err) {
  console.error('全局错误捕获:', err);
  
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
    console.warn('检测到access_token过期错误，立即处理...');
    
    // 立即尝试重新初始化游戏，不延迟
    if (globalThis.游戏逻辑 && globalThis.游戏逻辑.重新初始化游戏) {
      try {
        console.log('尝试重新初始化游戏...');
        const result = globalThis.游戏逻辑.重新初始化游戏();
        if (result) {
          console.log('重新初始化游戏成功');
          return true;
        } else {
          console.log('重新初始化游戏失败，尝试降级模式...');
          if (globalThis.游戏逻辑.初始化游戏降级模式) {
            globalThis.游戏逻辑.初始化游戏降级模式();
            console.log('降级模式初始化成功');
            return true;
          }
        }
      } catch (e) {
        console.error('重新初始化游戏异常:', e);
        // 立即尝试降级模式
        if (globalThis.游戏逻辑.初始化游戏降级模式) {
          try {
            globalThis.游戏逻辑.初始化游戏降级模式();
            console.log('降级模式初始化成功');
            return true;
          } catch (de) {
            console.error('降级模式初始化失败:', de);
          }
        }
      }
    }
  }
  
  return false;
}

// 测试场景1: 字符串形式的access_token过期错误
console.log('\n--- 测试场景1: 字符串形式的access_token过期错误 ---');
const result1 = setupGlobalErrorHandler('webapi_getwxaasyncsecinfo:fail access_token expired');
console.log(`测试结果1: ${result1 ? '通过' : '失败'}`);

// 测试场景2: 对象形式的access_token过期错误
console.log('\n--- 测试场景2: 对象形式的access_token过期错误 ---');
const result2 = setupGlobalErrorHandler({ errMsg: 'webapi_getwxaasyncsecinfo:fail access_token expired' });
console.log(`测试结果2: ${result2 ? '通过' : '失败'}`);

// 测试场景3: 包含错误码42001的错误
console.log('\n--- 测试场景3: 包含错误码42001的错误 ---');
const result3 = setupGlobalErrorHandler({ errMsg: 'some error:42001' });
console.log(`测试结果3: ${result3 ? '通过' : '失败'}`);

// 测试场景4: 非access_token过期错误
console.log('\n--- 测试场景4: 非access_token过期错误 ---');
const result4 = setupGlobalErrorHandler('normal error');
console.log(`测试结果4: ${!result4 ? '通过 (正确识别非token错误)' : '失败'}`);

console.log('\n=== 测试完成 ===');
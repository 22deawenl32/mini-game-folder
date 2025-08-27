// 完整错误处理流程测试脚本
console.log('=== 开始完整错误处理流程测试 ===\n');

// 模拟游戏环境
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

globalThis.需要重新渲染 = false;

globalThis.gameState = 'init';

// 模拟wx对象
globalThis.wx = {
  onWindowResize: function() {},
  showToast: function() {},
  onAppShow: function(callback) {
    this.appShowCallback = callback;
  },
  // 模拟触发onAppShow事件
  triggerAppShow: function() {
    if (this.appShowCallback) {
      console.log('[wx] 触发应用重新显示事件');
      this.appShowCallback();
    }
  }
};

// 模拟函数
function 预加载关键图片() {
  return new Promise(resolve => {
    setTimeout(resolve, 10);
  });
}

function 检查首登() {
  return new Promise(resolve => {
    setTimeout(resolve, 10);
  });
}

function 绑定触摸事件() {
  // 模拟绑定触摸事件
}

// 从gameluoj.js复制的初始化游戏函数
async function 初始化游戏() {
  try {
    console.log('[游戏] 开始初始化游戏...');
    
    // 预加载图片
    await 预加载关键图片();
    
    // 监听屏幕尺寸变化
    wx.onWindowResize(() => {
      globalThis.需要重新渲染 = true;
    });
    
    // 检查首登状态
    await 检查首登();
    
    // 绑定触摸事件
    绑定触摸事件();
    
    console.log('[游戏] 游戏初始化成功');
    return true;
  } catch (err) {
    console.error('[游戏] 游戏初始化失败:', err);
    
    // 检测access_token过期错误
    const isAccessTokenError = err && 
      ((typeof err === 'string' && 
        (err.includes('access_token expired') || 
         err.includes('42001') || 
         err.includes('webapi_getwxaasyncsecinfo:fail'))) || 
       (err && err.errMsg && 
        (err.errMsg.includes('access_token expired') || 
         err.errMsg.includes('42001') || 
         err.errMsg.includes('webapi_getwxaasyncsecinfo:fail'))));
    
    if (isAccessTokenError) {
      console.warn('[游戏] 初始化过程中检测到access_token过期错误');
      // 立即尝试重新初始化
      try {
        console.log('[游戏] 尝试立即重新初始化游戏...');
        return 重新初始化游戏();
      } catch (retryErr) {
        console.error('[游戏] 重新初始化也失败了:', retryErr);
      }
    }
    
    // 如果初始化失败，尝试降级模式
    try {
      console.log('[游戏] 尝试使用降级模式初始化游戏...');
      初始化游戏降级模式();
      return false;
    } catch (degradeErr) {
      console.error('[游戏] 降级模式初始化也失败了:', degradeErr);
    }
    
    return false;
  }
}

// 从gameluoj.js复制的重新初始化游戏函数
function 重新初始化游戏() {
  console.log('[游戏] 开始重新初始化游戏...');
  
  // 清理现有资源
  try {
    globalThis.gameState = 'reinitializing';
    
    console.log('[游戏] 清理资源完成，重新加载游戏...');
    
    // 重新初始化游戏（使用立即执行的async函数确保捕获异常）
    (async function() {
      try {
        const result = await 初始化游戏();
        if (result) {
          console.log('[游戏] 重新初始化游戏成功');
          globalThis.gameState = 'running';
        } else {
          console.log('[游戏] 重新初始化游戏未完全成功');
          globalThis.gameState = 'degraded';
        }
      } catch (err) {
        console.error('[游戏] 重新初始化游戏过程中发生错误:', err);
        // 如果重新初始化失败，尝试降级模式
        try {
          初始化游戏降级模式();
          globalThis.gameState = 'degraded';
        } catch (degradeErr) {
          console.error('[游戏] 降级模式初始化也失败了:', degradeErr);
          globalThis.gameState = 'crashed';
        }
      }
    })();
    
    return true;
  } catch (err) {
    console.error('[游戏] 重新初始化游戏过程中发生错误:', err);
    // 如果重新初始化失败，尝试降级模式
    try {
      初始化游戏降级模式();
      globalThis.gameState = 'degraded';
      return false;
    } catch (degradeErr) {
      console.error('[游戏] 降级模式初始化也失败了:', degradeErr);
      globalThis.gameState = 'crashed';
      return false;
    }
  }
}

// 从gameluoj.js复制的初始化游戏降级模式函数
function 初始化游戏降级模式() {
  console.log('[游戏] 启用游戏降级模式...');
  
  try {
    globalThis.gameState = 'degraded';
  } catch (err) {
    console.error('[游戏] 降级模式初始化失败:', err);
    globalThis.gameState = 'crashed';
  }
}

// 全局错误处理器
function setupGlobalErrorHandler(err) {
  console.error('[全局] 全局错误捕获:', err);
  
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
    console.warn('[全局] 检测到access_token过期错误，立即处理...');
    
    // 立即尝试重新初始化游戏
    try {
      console.log('[全局] 尝试重新初始化游戏...');
      const result = 重新初始化游戏();
      if (result) {
        console.log('[全局] 重新初始化游戏成功');
        return true;
      }
    } catch (e) {
      console.error('[全局] 重新初始化游戏异常:', e);
    }
  }
  
  return false;
}

// 模拟游戏逻辑对象
globalThis.游戏逻辑 = {
  重新初始化游戏: 重新初始化游戏,
  初始化游戏降级模式: 初始化游戏降级模式
};

// 测试场景1: 正常初始化游戏
console.log('\n--- 测试场景1: 正常初始化游戏 ---');
// 修复: 使用立即执行的async函数包装await调用
(async function() {
  try {
    const result1 = await 初始化游戏();
    console.log(`测试结果1: ${result1 ? '通过' : '失败'} | 游戏状态: ${globalThis.gameState}`);
  } catch (e) {
    console.error('测试场景1失败:', e);
  }
})();

// 重置游戏状态
globalThis.gameState = 'init';

// 测试场景2: 初始化过程中模拟access_token过期错误
console.log('\n--- 测试场景2: 初始化过程中模拟access_token过期错误 ---');

// 临时修改预加载图片函数以模拟错误
const originalPreload = 预加载关键图片;
预加载关键图片 = function() {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject('webapi_getwxaasyncsecinfo:fail access_token expired');
    }, 10);
  });
};

// 修复: 使用立即执行的async函数包装await调用
(async function() {
  try {
    await new Promise(resolve => {
      setTimeout(() => {
        (async function() {
          const result2 = await 初始化游戏().catch(err => {
            console.error('初始化捕获到错误:', err);
            // 手动调用全局错误处理器
            const handlerResult = setupGlobalErrorHandler(err);
            console.log(`测试结果2: ${handlerResult ? '通过' : '失败'} | 游戏状态: ${globalThis.gameState}`);
            resolve();
          });
        })();
      }, 10);
    });
  } catch (e) {
    console.error('测试场景2失败:', e);
  }
})();

// 恢复原始函数
setTimeout(() => {
  预加载关键图片 = originalPreload;
}, 200);

// 测试场景3: 模拟应用崩溃后重新显示
console.log('\n--- 测试场景3: 模拟应用崩溃后重新显示 ---');

globalThis.gameState = 'crashed';
console.log(`设置游戏状态为: crashed`);

// 绑定onAppShow事件处理器
wx.onAppShow(function() {
  console.log('[应用] 应用重新显示，检查运行状态...');
  // 重新显示时检查游戏状态
  if (globalThis.gameState === 'crashed') {
    console.log('[应用] 检测到游戏崩溃状态，尝试恢复...');
    if (globalThis.游戏逻辑 && globalThis.游戏逻辑.重新初始化游戏) {
      globalThis.游戏逻辑.重新初始化游戏();
    }
  }
});

// 触发应用重新显示事件
setTimeout(() => {
  wx.triggerAppShow();
  
  // 给一点时间让重新初始化完成
  setTimeout(() => {
    console.log(`测试结果3: 游戏状态: ${globalThis.gameState === 'running' || globalThis.gameState === 'degraded' ? '通过' : '失败'}`);
    console.log('\n=== 所有测试完成 ===');
  }, 100);
}, 100);

// 防止Node.js进程过早退出
setTimeout(() => {}, 500);
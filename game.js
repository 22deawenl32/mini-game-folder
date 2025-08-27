// game.js（入口文件）
// 微信小游戏全局错误处理器 - 优化版
(function() {
  try {
    console.log('游戏启动，初始化全局环境...');
    
    // 保存原始微信API方法
    const originalLoadSubpackage = wx.loadSubpackage;
    const originalLogin = wx.login;
    
    // 核心错误检测函数
    function isAccessTokenError(err) {
      return err && err.errMsg && 
        (err.errMsg.includes('access_token expired') || 
         err.errMsg.includes('42001') || 
         err.errMsg.includes('webapi_getwxaasyncsecinfo:fail'));
    }
    
    // 全局错误处理器 - 只设置一次
    function setupGlobalErrorHandler() {
      console.log('[增强版] 设置全局错误处理器');
      
      // 监听微信小程序错误
      wx.onError(function(err) {
        console.error('[增强版] 捕获到微信小程序错误:', err);
        
        // 增强的错误检测逻辑
        if (isAccessTokenError(err) || (typeof err === 'string' && (err.includes('access_token expired') || err.includes('42001')))) {
          console.warn('[增强版] 检测到access_token过期或安全信息错误，尝试立即处理...');
          
          // 立即尝试重新初始化游戏
          if (globalThis.游戏逻辑 && globalThis.游戏逻辑.重新初始化游戏) {
            try {
              console.log('[增强版] 立即尝试重新初始化游戏...');
              globalThis.游戏逻辑.重新初始化游戏();
            } catch (e) {
              console.error('[增强版] 重新初始化游戏失败:', e);
              // 尝试降级模式
              if (globalThis.游戏逻辑.初始化游戏降级模式) {
                console.log('[增强版] 尝试使用降级模式初始化游戏...');
                globalThis.游戏逻辑.初始化游戏降级模式();
              }
            }
          }
        }
      });
    }
    
    // 重写wx.loadSubpackage方法，添加内置错误处理
    wx.loadSubpackage = function(options) {
      const originalSuccess = options.success;
      const originalFail = options.fail;
      
      console.log(`[增强版] 开始加载分包: ${options.name || '未知分包'}`);
      
      return originalLoadSubpackage({
        ...options,
        success: function(res) {
          console.log(`[增强版] 分包 ${options.name || '未知分包'} 加载成功`);
          originalSuccess && originalSuccess(res);
        },
        fail: function(err) {
          console.error(`[增强版] 分包 ${options.name || '未知分包'} 加载失败:`, err);
          
          // 检测access_token过期或安全信息错误
          if (isAccessTokenError(err)) {
            console.warn(`[增强版] 分包加载检测到access_token过期，尝试处理...`);
          }
          
          originalFail && originalFail(err);
        }
      });
    };
    
    // 重写wx.login方法，确保token刷新机制
    wx.login = function(options) {
      const originalSuccess = options.success;
      const originalFail = options.fail;
      
      return originalLogin({
        ...options,
        success: function(res) {
          console.log('[增强版] 登录成功，重新获取了token:', res.code ? 'code已获取' : '无code');
          originalSuccess && originalSuccess(res);
        },
        fail: function(err) {
          console.error('[增强版] 登录失败:', err);
          
          // 登录失败可能是token过期问题
          if (isAccessTokenError(err)) {
            console.warn('[增强版] 登录失败检测到token过期，建议用户刷新页面...');
            try {
              wx.showToast({
                title: '登录过期，请刷新页面',
                icon: 'none',
                duration: 3000
              });
            } catch (toastErr) {
              console.error('显示提示失败:', toastErr);
            }
          }
          
          originalFail && originalFail(err);
        }
      });
    };
    
    console.log('[增强版] 微信API增强包装完成');
    
    // 导入游戏主逻辑并暴露到全局
    try {
      const 游戏逻辑 = require('./code/game/gameluoj.js');
      globalThis.游戏逻辑 = 游戏逻辑;
      console.log('游戏逻辑模块加载成功');
    } catch (e) {
      console.error('游戏逻辑模块加载失败:', e);
    }
    
    // 立即设置全局错误处理器
    setupGlobalErrorHandler();
    
    // API错误处理包装函数
    globalThis.wxApiWithErrorHandling = function(apiName, params) {
      return new Promise((resolve, reject) => {
        try {
          wx[apiName]({
            ...params,
            success: resolve,
            fail: (err) => {
              console.error(`[增强版] API ${apiName} 调用失败:`, err);
              if (isAccessTokenError(err)) {
                console.warn(`[增强版] API ${apiName} 调用时检测到access_token过期`);
              }
              reject(err);
            }
          });
        } catch (e) {
          console.error(`[增强版] API ${apiName} 调用异常:`, e);
          reject(e);
        }
      });
    };
    
    // 测试基础环境
    try {
      // 安全区域测试
      require('./test_safe_area.js');
      // 分包模块导入测试
      require('./test_subpackage_import.js');
      // 模块导入测试
      require('./code/game/test_module_import_in_game.js');
      require('./test_cpmj_subpackage_entry.js');
      require('./test_all_fixes.js'); // 综合测试所有修复
      console.log('测试模块加载完成');
    } catch (e) {
      console.error('[增强版] 测试模块加载失败，但继续执行主逻辑:', e);
    }
    
    // 分包加载管理器 - 增强版，带智能重试机制
    const subpackageLoader = {
      loadedPackages: {},
      maxRetries: 3,
      retryDelays: [1500, 2000, 3000], // 递增的重试延迟
      
      // 强制重置所有加载状态
      resetAllPackages() {
        console.log('重置所有分包加载状态...');
        this.loadedPackages = {};
        loadedPackagesCount = 0;
        failedPackagesCount = 0;
      },
      
      // 重新加载所有分包
      reloadAllPackages() {
        console.log('开始重新加载所有分包...');
        this.resetAllPackages();
        requiredPackages.forEach(pkgName => {
          this.loadPackageWithRetry(pkgName, 0, checkAllPackagesLoaded);
        });
      },
      
      loadPackageWithRetry(pkgName, retries = 0, callback) {
        // 如果已经加载成功，直接执行回调
        if (this.loadedPackages[pkgName]) {
          console.log(`分包 ${pkgName} 已加载，直接执行回调`);
          callback && callback(true);
          return;
        }
        
        console.log(`开始${retries > 0 ? '重试' : ''}加载分包: ${pkgName} (${retries + 1}/${this.maxRetries + 1})`);
        
        wx.loadSubpackage({
          name: pkgName,
          success: (res) => {
            console.log(`${pkgName} 分包预加载成功:`, res);
            this.loadedPackages[pkgName] = true;
            callback && callback(true);
          },
          fail: (err) => {
            console.error(`${pkgName} 分包预加载失败:`, err);
            
            // 增强的错误检测
            if (isAccessTokenError(err)) {
              console.warn(`分包 ${pkgName} 加载失败: access_token过期或安全信息错误`);
              // 对于access_token错误，立即触发全局重置
              if (retries === 0) {
                console.log('首次遇到access_token错误，尝试重置并重新加载所有分包...');
                this.reloadAllPackages();
                return;
              }
            }
            
            // 递增的重试延迟策略
            const currentDelay = this.retryDelays[retries] || 1500;
            
            // 如果还有重试次数，延迟重试
            if (retries < this.maxRetries) {
              console.log(`将在${currentDelay}ms后重试加载分包: ${pkgName}`);
              setTimeout(() => {
                this.loadPackageWithRetry(pkgName, retries + 1, callback);
              }, currentDelay);
            } else {
              console.error(`分包 ${pkgName} 达到最大重试次数，加载失败`);
              callback && callback(false);
            }
          }
        });
      }
    };
    
    // 监听分包加载完成事件（确保所有核心分包加载后初始化游戏）
    let loadedPackagesCount = 0;
    let failedPackagesCount = 0;
    const requiredPackages = ['sub-dish-core', 'sub-cook', 'sub-clk', 'sub-caiban', 'sub-daizhi', 'sub-keren', 'sub-wacai'];
    const totalPackages = requiredPackages.length;
    
    function checkAllPackagesLoaded(success) {
      if (success) {
        loadedPackagesCount++;
      } else {
        failedPackagesCount++;
      }
      
      // 检查是否所有包都已处理（成功或失败）
      if (loadedPackagesCount + failedPackagesCount === totalPackages) {
        console.log(`分包加载结果: 成功${loadedPackagesCount}/${totalPackages}，失败${failedPackagesCount}/${totalPackages}`);
        
        // 初始化游戏
        console.log('开始初始化游戏...');
        setTimeout(() => {
          try {
            if (globalThis.游戏逻辑 && globalThis.游戏逻辑.初始化游戏) {
              globalThis.游戏逻辑.初始化游戏();
              console.log('游戏初始化完成');
            } else {
              console.warn('游戏逻辑或初始化函数不存在');
              throw new Error('游戏逻辑模块未正确加载');
            }
          } catch (e) {
            console.error('游戏初始化失败:', e);
            // 尝试使用降级模式初始化
            if (globalThis.游戏逻辑 && globalThis.游戏逻辑.初始化游戏降级模式) {
              console.log('尝试使用降级模式初始化游戏...');
              globalThis.游戏逻辑.初始化游戏降级模式();
            } else {
              console.error('降级模式初始化函数也不存在');
              try {
                wx.showToast({
                  title: '游戏加载失败',
                  icon: 'none',
                  duration: 3000
                });
              } catch (showErr) {
                console.error('显示错误提示失败:', showErr);
              }
            }
          }
        }, 1000); // 延迟初始化，确保资源加载稳定
      }
    }
    
    // 开始加载核心分包
    console.log('开始加载核心分包...');
    requiredPackages.forEach(pkgName => {
      subpackageLoader.loadPackageWithRetry(pkgName, 0, checkAllPackagesLoaded);
    });
    
    console.log('游戏初始化流程启动完成');
  } catch (e) {
    console.error('全局初始化失败:', e);
    // 紧急错误处理
    try {
      wx.onError(function(err) {
        console.error('紧急: 微信小程序全局错误:', err);
        try {
          wx.showToast({
            title: '游戏加载失败，请刷新页面',
            icon: 'none',
            duration: 3000
          });
        } catch (showErr) {
          console.error('显示错误提示失败:', showErr);
        }
      });
    } catch (emergencyErr) {
      console.error('紧急错误处理初始化也失败了:', emergencyErr);
    }
  }
})();
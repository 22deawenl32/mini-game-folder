// 详细的错误测试脚本，用于定位game.js中的具体问题
console.log('开始详细的game.js错误分析...');

// 创建一个临时的微信小程序环境模拟
console.log('模拟微信小程序环境...');
globalThis.wx = {
  onError: function(callback) {
    console.log('wx.onError 被注册');
    this._errorCallback = callback;
  },
  loadSubpackage: function(options) {
    console.log(`wx.loadSubpackage 被调用，分包名: ${options.name || '未知'}`);
    // 模拟成功加载
    setTimeout(() => {
      options.success && options.success({ loaded: true });
    }, 100);
  },
  login: function(options) {
    console.log('wx.login 被调用');
    // 模拟登录成功
    setTimeout(() => {
      options.success && options.success({ code: 'mock-code-123' });
    }, 100);
  },
  showToast: function(options) {
    console.log(`wx.showToast 被调用: ${options.title}`);
  },
  // 触发错误的方法
  triggerError: function(err) {
    console.log(`触发模拟错误: ${err}`);
    if (this._errorCallback) {
      this._errorCallback(err);
    }
  }
};

globalThis.globalThis = globalThis;

try {
  console.log('尝试加载game.js...');
  // 重写require，记录加载的模块
  const originalRequire = require;
  require = function(modulePath) {
    console.log(`require 被调用，加载模块: ${modulePath}`);
    
    // 对于已知的游戏逻辑模块，提供模拟实现
    if (modulePath === './code/game/gameluoj.js') {
      return {
        初始化游戏: function() {
          console.log('[模拟] 游戏逻辑.初始化游戏 被调用');
        },
        重新初始化游戏: function() {
          console.log('[模拟] 游戏逻辑.重新初始化游戏 被调用');
        },
        初始化游戏降级模式: function() {
          console.log('[模拟] 游戏逻辑.初始化游戏降级模式 被调用');
        }
      };
    }
    
    try {
      // 尝试加载真实模块，如果不存在则提供模拟实现
      return originalRequire(modulePath);
    } catch (e) {
      console.warn(`模块 ${modulePath} 加载失败:`, e.message);
      // 返回一个空对象作为模拟
      return {};
    }
  };
  
  // 尝试加载game.js并捕获所有错误
  const gameJsPath = require('path').resolve('./game.js');
  console.log(`game.js 路径: ${gameJsPath}`);
  
  // 使用fs读取文件内容，而不是直接require，这样可以更好地控制执行过程
  const fs = require('fs');
  const gameJsContent = fs.readFileSync(gameJsPath, 'utf8');
  console.log(`game.js 文件大小: ${gameJsContent.length} 字节`);
  
  // 检查文件结构
  console.log('\n=== 检查game.js文件结构 ===');
  const hasIIFEStart = gameJsContent.includes('(function() {');
  const hasIIFEEnd = gameJsContent.includes('})();');
  console.log(`立即执行函数开始: ${hasIIFEStart ? '✓ 存在' : '✗ 不存在'}`);
  console.log(`立即执行函数结束: ${hasIIFEEnd ? '✓ 存在' : '✗ 不存在'}`);
  
  // 检查onError监听次数
  const onErrorCount = (gameJsContent.match(/wx\.onError/g) || []).length;
  console.log(`wx.onError 监听次数: ${onErrorCount}`);
  
  // 检查loadSubpackage重写和调用
  const loadSubpackageOverrideCount = (gameJsContent.match(/wx\.loadSubpackage\s*=/g) || []).length;
  const loadSubpackageCallCount = (gameJsContent.match(/wx\.loadSubpackage\s*\(/g) || []).length;
  console.log(`wx.loadSubpackage 重写次数: ${loadSubpackageOverrideCount}`);
  console.log(`wx.loadSubpackage 调用次数: ${loadSubpackageCallCount}`);
  
  // 检查await使用
  const awaitCount = (gameJsContent.match(/\bawait\b/g) || []).length;
  const asyncFunctionCount = (gameJsContent.match(/async\s+function/g) || []).length;
  console.log(`await 关键字使用次数: ${awaitCount}`);
  console.log(`async 函数声明次数: ${asyncFunctionCount}`);
  
  console.log('\n=== 尝试执行简化版的game.js代码 ===');
  
  // 提取并执行核心错误处理部分，而不是整个文件，以避免副作用
  const setupGlobalErrorHandlerMatch = gameJsContent.match(/function\s+setupGlobalErrorHandler\s*\(\)\s*\{[\s\S]*?\}/);
  if (setupGlobalErrorHandlerMatch) {
    console.log('找到setupGlobalErrorHandler函数定义');
    
    // 尝试在安全的环境中执行这个函数
    try {
      console.log('尝试创建一个隔离的setupGlobalErrorHandler函数...');
      
      // 提取函数体内容
      const funcBody = setupGlobalErrorHandlerMatch[0].replace(/function\s+setupGlobalErrorHandler\s*\(\)\s*\{/, '').replace(/\}$/, '');
      
      // 创建一个新的安全上下文
      const safeContext = {
        wx: globalThis.wx,
        console: console,
        游戏逻辑: {
          重新初始化游戏: function() {
            console.log('[安全上下文] 游戏逻辑.重新初始化游戏 被调用');
          },
          初始化游戏降级模式: function() {
            console.log('[安全上下文] 游戏逻辑.初始化游戏降级模式 被调用');
          }
        },
        globalThis: {
          wxApiWithErrorHandling: null
        }
      };
      
      // 创建一个安全的函数并执行
      const safeErrorHandler = new Function('wx', 'console', '游戏逻辑', 'globalThis', funcBody);
      safeErrorHandler(safeContext.wx, safeContext.console, safeContext.游戏逻辑, safeContext.globalThis);
      
      console.log('安全执行setupGlobalErrorHandler函数成功');
      
      // 测试错误处理功能
      console.log('\n=== 测试错误处理功能 ===');
      console.log('测试1: 触发普通错误');
      globalThis.wx.triggerError('普通错误测试');
      
      console.log('\n测试2: 触发access_token过期错误');
      globalThis.wx.triggerError('webapi_getwxaasyncsecinfo:fail access_token expired');
      
      console.log('\n测试3: 触发42001错误');
      globalThis.wx.triggerError('错误码: 42001');
    } catch (e) {
      console.error('执行setupGlobalErrorHandler函数时出错:', e);
    }
  } else {
    console.error('未找到setupGlobalErrorHandler函数定义');
  }
  
  console.log('\n=== 测试完成 ===');
  console.log('\n建议修复方案:');
  if (onErrorCount > 1) {
    console.log('- 移除重复的wx.onError监听，保留一个全局错误处理器');
  }
  if (loadSubpackageOverrideCount > 0 && loadSubpackageCallCount > 0) {
    console.log('- 确保wx.loadSubpackage的重写不会影响到subpackageLoader中的调用');
  }
  console.log('- 简化错误处理逻辑，避免多层嵌套的try-catch');
  console.log('- 为所有require调用添加错误处理，避免因模块不存在导致游戏崩溃');
  
} catch (e) {
  console.error('测试过程中发生严重错误:', e);
  console.log('\n错误堆栈:', e.stack);
  
  // 尝试进行更深入的错误分析
  console.log('\n=== 深入错误分析 ===');
  if (e.message.includes('Cannot find module')) {
    console.log('错误类型: 模块加载失败');
    console.log('可能原因: 缺少必要的依赖模块');
    console.log('建议: 检查所有require路径是否正确，安装缺失的依赖');
  } else if (e.message.includes('is not defined')) {
    console.log('错误类型: 未定义的变量或函数');
    console.log('可能原因: 变量作用域问题或拼写错误');
    console.log('建议: 检查变量和函数的定义和作用域');
  } else if (e.message.includes('Unexpected token')) {
    console.log('错误类型: 语法错误');
    console.log('可能原因: 代码语法错误或JSON格式错误');
    console.log('建议: 检查代码语法，特别是括号、引号等配对符号');
  }
}
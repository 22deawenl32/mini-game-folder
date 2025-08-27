// test_gameann_import_wx.js
// 微信小游戏环境专用的gameann.js模块测试文件

console.log('[微信环境测试] === 开始测试gameann.js模块导入 ===');

// 确保在微信环境中运行
if (typeof wx === 'undefined') {
  console.error('[微信环境测试] ❌ 错误: 请在微信开发者工具或微信客户端中运行此测试');
} else {
  console.log('[微信环境测试] ✅ 已确认在微信环境中运行');

  // 预加载分包
  console.log('[微信环境测试] 预加载sub-dish-core分包...');
  wx.loadSubpackage({
    name: 'sub-dish-core',
    success: () => {
      console.log('[微信环境测试] ✅ sub-dish-core分包加载成功');
      
      console.log('[微信环境测试] 预加载sub-yinye分包...');
      
      // 分包加载函数，支持重试
      function loadYinyeSubpackage(retryCount = 0) {
        wx.loadSubpackage({
          name: 'sub-yinye',
          success: () => {
            console.log('[微信环境测试] ✅ sub-yinye分包加载成功');
            
            // 延迟执行，确保分包完全初始化
            setTimeout(() => {
              try {
                console.log('[微信环境测试] 尝试导入gameann.js模块...');
                const 按钮系统 = require('./code/game/gameann.js');
                console.log('[微信环境测试] ✅ gameann.js模块导入成功');

                // 测试模块方法
                console.log('[微信环境测试] 测试1: 查看模块导出的方法');
                console.log('[微信环境测试] 模块方法列表:', Object.keys(按钮系统).join(', '));

                // 测试初始化UI
                console.log('[微信环境测试] 测试2: 调用initUI方法');
                if (按钮系统.initUI) {
                  按钮系统.initUI();
                  console.log('[微信环境测试] ✅ initUI方法调用成功');
                } else {
                  console.log('[微信环境测试] ❌ initUI方法不存在');
                }

                // 测试cpmj逻辑模块访问
                console.log('[微信环境测试] 测试3: 尝试访问cpmj逻辑模块');
                try {
                  // 使用getter属性访问cpmj逻辑
                  const cpmj = 按钮系统.cpmj逻辑;
                  console.log('[微信环境测试] ✅ 成功访问cpmj逻辑模块');
                  console.log('[微信环境测试] cpmj逻辑模块方法:', Object.keys(cpmj).join(', '));
                } catch (error) {
                  console.log('[微信环境测试] ❌ 访问cpmj逻辑模块失败:', error.message);
                  console.log('[微信环境测试] 错误堆栈:', error.stack);
                }

                // 尝试直接导入营业逻辑模块
                console.log('[微信环境测试] 测试4: 尝试直接导入营业逻辑模块...');
                try {
                  const 营业逻辑 = require('./subpackages/sub-yinye/yinyeluoj.js');
                  console.log('[微信环境测试] ✅ 成功直接导入营业逻辑模块');
                  console.log('[微信环境测试] 营业逻辑模块方法:', Object.keys(营业逻辑).join(', '));
                } catch (e) {
                  console.error('[微信环境测试] ❌ 直接导入营业逻辑模块失败:', e.message);
                  console.error('[微信环境测试] 直接导入错误堆栈:', e.stack);
                }

                console.log('[微信环境测试] === 测试完成 ===');
              } catch (error) {
                console.error('[微信环境测试] ❌ gameann.js模块导入失败:', error.message);
                console.error('[微信环境测试] 错误堆栈:', error.stack);
              }
            }, 1000); // 延迟1秒执行
          },
          fail: (err) => {
            console.error('[微信环境测试] ❌ sub-yinye分包加载失败 (尝试' + (retryCount + 1) + '):', err);
            console.error('[微信环境测试] 错误详情:', JSON.stringify(err));
            
            // 如果重试次数小于3次，则重试
            if (retryCount < 3) {
              console.log('[微信环境测试] 准备重试加载sub-yinye分包...');
              setTimeout(() => {
                loadYinyeSubpackage(retryCount + 1);
              }, 1000); // 延迟1秒后重试
            } else {
              console.error('[微信环境测试] ❌ sub-yinye分包加载失败，已达到最大重试次数');
            }
          }
        });
      }

      // 开始加载sub-yinye分包
      loadYinyeSubpackage();
    },
    fail: (err) => {
      console.error('[微信环境测试] ❌ sub-dish-core分包加载失败:', err);
    }
  });
}
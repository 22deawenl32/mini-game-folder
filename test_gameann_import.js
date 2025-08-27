// test_gameann_import.js
// 测试gameann.js模块的导入和使用

console.log('[测试] === 开始测试gameann.js模块导入 ===');

// 延迟执行，确保分包系统已初始化
setTimeout(() => {
  try {
    console.log('[测试] 尝试导入gameann.js模块...');
    const 按钮系统 = require('./code/game/gameann.js');
    console.log('[测试] ✅ gameann.js模块导入成功');

    // 测试模块方法
    console.log('[测试] 测试1: 查看模块导出的方法');
    console.log('[测试] 模块方法列表:', Object.keys(按钮系统).join(', '));

    // 测试初始化UI
    console.log('[测试] 测试2: 调用initUI方法');
    if (按钮系统.initUI) {
      按钮系统.initUI();
      console.log('[测试] ✅ initUI方法调用成功');
    } else {
      console.log('[测试] ❌ initUI方法不存在');
    }

    // 测试cpmj逻辑模块访问
    console.log('[测试] 测试3: 尝试访问cpmj逻辑模块');
    try {
      // 使用getter属性访问cpmj逻辑
      const cpmj = 按钮系统.cpmj逻辑;
      console.log('[测试] ✅ 成功访问cpmj逻辑模块');
      console.log('[测试] cpmj逻辑模块方法:', Object.keys(cpmj).join(', '));
    } catch (error) {
      console.log('[测试] ❌ 访问cpmj逻辑模块失败:', error.message);
      console.log('[测试] 错误堆栈:', error.stack);
    }

    console.log('[测试] === 测试完成 ===');
  } catch (error) {
    console.error('[测试] ❌ gameann.js模块导入失败:', error.message);
    console.error('[测试] 错误堆栈:', error.stack);

    // 尝试直接导入营业逻辑模块以诊断问题
    try {
      console.log('[测试] 尝试直接导入营业逻辑模块...');
      const 营业逻辑 = require('./subpackages/sub-yinye/yinyeluoj.js');
      console.log('[测试] ✅ 成功直接导入营业逻辑模块');
    } catch (e) {
      console.error('[测试] ❌ 直接导入营业逻辑模块失败:', e.message);
      console.error('[测试] 直接导入错误堆栈:', e.stack);
    }
  }
}, 2000); // 延迟2秒执行，给更多时间初始化分包系统
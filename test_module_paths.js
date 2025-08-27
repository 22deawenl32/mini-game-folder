// test_module_paths.js
// 简单测试各个分包模块的导入路径

console.log('=== 开始测试分包模块导入路径 ===');

// 测试1: 直接导入sub-daizhi模块
console.log('测试1: 尝试直接导入sub-daizhi模块...');
try {
  const 待制逻辑 = require('./subpackages/sub-daizhi/daizluoj.js');
  console.log('✅ sub-daizhi模块导入成功');
  console.log('模块方法:', Object.keys(待制逻辑).join(', '));
} catch (error) {
  console.error('❌ sub-daizhi模块导入失败:', error.message);
  console.error('错误堆栈:', error.stack);
}

// 测试2: 直接导入sub-dish-core模块
console.log('\n测试2: 尝试直接导入sub-dish-core模块...');
try {
  const cpmj逻辑 = require('./subpackages/sub-dish-core/cpmjluoj.js');
  console.log('✅ sub-dish-core模块导入成功');
  console.log('模块方法:', Object.keys(cpmj逻辑).join(', '));
} catch (error) {
  console.error('❌ sub-dish-core模块导入失败:', error.message);
  console.error('错误堆栈:', error.stack);
}

// 测试3: 直接导入sub-yinye模块
console.log('\n测试3: 尝试直接导入sub-yinye模块...');
try {
  const 营业逻辑 = require('./subpackages/sub-yinye/yinyeluoj.js');
  console.log('✅ sub-yinye模块导入成功');
  console.log('模块方法:', Object.keys(营业逻辑).join(', '));
} catch (error) {
  console.error('❌ sub-yinye模块导入失败:', error.message);
  console.error('错误堆栈:', error.stack);
}

// 测试4: 使用相对路径从code/game目录导入
console.log('\n测试4: 尝试从code/game目录相对路径导入...');
try {
  const 待制逻辑 = require('../../subpackages/sub-daizhi/daizluoj.js');
  console.log('✅ 从code/game目录导入sub-daizhi模块成功');
} catch (error) {
  console.error('❌ 从code/game目录导入sub-daizhi模块失败:', error.message);
}

// 测试5: 先加载分包再导入
console.log('\n测试5: 先加载分包再导入...');
console.log('开始加载sub-dish-core分包...');
wx.loadSubpackage({
  name: 'sub-dish-core',
  success: () => {
    console.log('✅ sub-dish-core分包加载成功');
    try {
      const cpmj逻辑 = require('./subpackages/sub-dish-core/cpmjluoj.js');
      console.log('✅ 分包加载后导入cpmj逻辑模块成功');
    } catch (error) {
      console.error('❌ 分包加载后导入cpmj逻辑模块失败:', error.message);
    }
  },
  fail: (err) => {
    console.error('❌ sub-dish-core分包加载失败:', err);
  }
});

console.log('=== 测试完成 ===');
// 测试daoysxr模块是否能被正确引用
console.log('开始测试daoysxr模块引用...');

try {
  // 尝试引用daoysxr模块
  const daoysxr = require('subpackages/sub-cook/daoysxr.js');
  console.log('成功加载daoysxr模块！');
  console.log('模块导出内容:', Object.keys(daoysxr));

  // 测试模块功能
  if (daoysxr.绘制食材) {
    console.log('绘制食材函数存在');
  } else {
    console.log('绘制食材函数不存在');
  }

  console.log('测试完成！');
} catch (error) {
  console.error('加载daoysxr模块失败:', error);
}
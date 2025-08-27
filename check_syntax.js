try {
  // 简单地require game.js文件来检查语法
  require('./game.js');
  console.log('✅ game.js语法检查通过，没有语法错误！');
} catch (e) {
  console.error('❌ game.js语法检查失败:', e.message);
}
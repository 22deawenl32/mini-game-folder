// 专门检查game.js中两个主要错误的修复情况
console.log('开始检查game.js修复情况...');

// 检查1: wx.onAppShow调用是否已移除
const fs = require('fs');
const path = require('path');

const gameJsPath = path.resolve('./game.js');
let gameJsContent;

try {
  gameJsContent = fs.readFileSync(gameJsPath, 'utf8');
  console.log('成功读取game.js文件');
} catch (e) {
  console.error('读取game.js文件失败:', e);
  process.exit(1);
}

// 检查wx.onAppShow是否还存在
const hasOnAppShow = gameJsContent.includes('wx.onAppShow');
if (hasOnAppShow) {
  console.error('错误: game.js中仍存在wx.onAppShow调用！');
  // 查找所有出现的位置
  const matches = [...gameJsContent.matchAll(/wx\.onAppShow/g)];
  console.log(`找到 ${matches.length} 处wx.onAppShow调用`);
} else {
  console.log('✓ 检查通过: game.js中已移除所有wx.onAppShow调用');
}

// 检查2: 是否在非async函数中使用await
// 这是一个简单的检查，不是100%准确的，但能捕获大多数情况
const hasAwaitWithoutAsync = gameJsContent.match(/(?:^|\n|\r)(?!\s*async)[\w\s\S]*?\bawait\b/);
if (hasAwaitWithoutAsync) {
  console.error('错误: game.js中可能存在在非async函数中使用await的情况！');
  // 显示找到的第一个问题
  const line = gameJsContent.substring(0, hasAwaitWithoutAsync.index).split('\n').length;
  console.log(`在第${line}行附近发现问题:`, hasAwaitWithoutAsync[0].trim());
} else {
  console.log('✓ 检查通过: game.js中没有在非async函数中使用await的明显问题');
}

// 额外检查: 文件结构是否完整（确保立即执行函数正确闭合）
const hasIIFEStart = gameJsContent.includes('(function() {');
const hasIIFEEnd = gameJsContent.includes('})();');

if (!hasIIFEStart || !hasIIFEEnd) {
  console.error('警告: game.js文件结构可能不完整');
  if (!hasIIFEStart) console.log('  - 未找到立即执行函数的开始');
  if (!hasIIFEEnd) console.log('  - 未找到立即执行函数的结束');
} else {
  console.log('✓ 检查通过: game.js文件结构完整');
}

console.log('\n=== 修复验证检查完成 ===');
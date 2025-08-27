// 全局语法检查脚本
// 检查是否还有 "await is only valid in async functions" 错误

console.log('开始执行全局语法检查...');

// 尝试加载关键模块
try {
    console.log('1. 检查 imageLoader.js...');
    const imageLoader = require('./code/game/imageLoader.js');
    console.log('✅ imageLoader.js 加载成功，语法正确');
} catch (error) {
    console.error('❌ imageLoader.js 语法错误:', error.message);
}

try {
    console.log('2. 检查 gameluoj.js...');
    const gameLogic = require('./code/game/gameluoj.js');
    console.log('✅ gameluoj.js 加载成功，语法正确');
} catch (error) {
    console.error('❌ gameluoj.js 语法错误:', error.message);
}

try {
    console.log('3. 检查 cpmjysxr.js...');
    const cpmjRender = require('./subpackages/sub-dish-core/cpmjysxr.js');
    console.log('✅ cpmjysxr.js 加载成功，语法正确');
} catch (error) {
    console.error('❌ cpmjysxr.js 语法错误:', error.message);
}

try {
    console.log('4. 检查 daizluoj.js...');
    const daizLogic = require('./subpackages/sub-daizhi/daizluoj.js');
    console.log('✅ daizluoj.js 加载成功，语法正确');
} catch (error) {
    console.error('❌ daizluoj.js 语法错误:', error.message);
}

try {
    console.log('5. 检查 clkluoj.js...');
    const clkLogic = require('./subpackages/sub-clk/clkluoj.js');
    console.log('✅ clkluoj.js 加载成功，语法正确');
} catch (error) {
    console.error('❌ clkluoj.js 语法错误:', error.message);
}

try {
    console.log('6. 检查 clkysxr.js...');
    const clkRender = require('./subpackages/sub-clk/clkysxr.js');
    console.log('✅ clkysxr.js 加载成功，语法正确');
} catch (error) {
    console.error('❌ clkysxr.js 语法错误:', error.message);
}

console.log('\n全局语法检查完成!');
console.log('如果没有报错，说明修复已经解决了 "await is only valid in async functions" 错误。');
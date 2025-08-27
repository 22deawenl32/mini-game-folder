// 微信小游戏环境测试脚本
// 验证微信小游戏API和环境是否正常工作

console.log('=== 微信小游戏环境测试开始 ===');

// 检查微信API是否可用
if (typeof wx !== 'undefined') {
  console.log('✅ 微信小游戏环境已检测到');
  
  // 列出可用的关键API
  const keyApis = ['createCanvas', 'login', 'loadSubpackage', 'showToast', 'onError', 'getSystemInfoSync'];
  
  keyApis.forEach(api => {
    if (typeof wx[api] === 'function') {
      console.log(`✅ wx.${api} 函数可用`);
    } else {
      console.warn(`⚠️ wx.${api} 函数不可用或未定义`);
    }
  });
  
  // 测试获取系统信息
  try {
    const systemInfo = wx.getSystemInfoSync();
    console.log('✅ 获取系统信息成功:', {
      platform: systemInfo.platform,
      screenWidth: systemInfo.screenWidth,
      screenHeight: systemInfo.screenHeight,
      SDKVersion: systemInfo.SDKVersion
    });
  } catch (e) {
    console.error('❌ 获取系统信息失败:', e);
  }
  
  // 检查分包配置
  try {
    const gameConfig = require('./game.json');
    console.log('✅ 读取游戏配置成功');
    console.log(`✅ 分包数量: ${gameConfig.subpackages ? gameConfig.subpackages.length : 0}`);
  } catch (e) {
    console.error('❌ 读取游戏配置失败:', e);
  }
  
  // 检查游戏主循环
  try {
    const gameLogic = require('./code/game/gameluoj.js');
    console.log('✅ 游戏逻辑模块加载成功');
    console.log('✅ 主要游戏函数:', {
      初始化游戏: typeof gameLogic.初始化游戏 === 'function',
      重新初始化游戏: typeof gameLogic.重新初始化游戏 === 'function',
      初始化游戏降级模式: typeof gameLogic.初始化游戏降级模式 === 'function'
    });
  } catch (e) {
    console.error('❌ 加载游戏逻辑模块失败:', e);
  }
  
  console.log('=== 微信小游戏环境测试完成 ===');
} else {
  console.error('❌ 未检测到微信小游戏环境');
  console.log('请在微信开发者工具或微信环境中运行此游戏');
  console.log('=== 微信小游戏环境测试完成 ===');
}
// 测试safeArea是否可用
console.log('测试safeArea是否可用');

// 方式1: 直接获取系统信息
const sysInfo = wx.getSystemInfoSync();
console.log('系统信息中的safeArea:', sysInfo.safeArea);

// 方式2: 延迟获取，确保页面已加载
setTimeout(function() {
  const sysInfoDelayed = wx.getSystemInfoSync();
  console.log('延迟500ms获取的safeArea:', sysInfoDelayed.safeArea);
}, 500);

// 方式3: 再次延迟获取
setTimeout(function() {
  const sysInfoDelayed2 = wx.getSystemInfoSync();
  console.log('延迟1000ms获取的safeArea:', sysInfoDelayed2.safeArea);
}, 1000);

// 方式4: 检查是否存在safeArea
if (!sysInfo.safeArea) {
  console.warn('safeArea不存在，尝试使用屏幕尺寸代替');
  // 如果没有safeArea，使用屏幕尺寸作为备选
  const screenWidth = sysInfo.screenWidth;
  const screenHeight = sysInfo.screenHeight;
  console.log('屏幕尺寸:', {width: screenWidth, height: screenHeight});
}
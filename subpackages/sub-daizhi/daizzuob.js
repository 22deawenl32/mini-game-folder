// 5个待制圆框的比例配置（基于画布宽高，适配不同屏幕）
const 待制圆框比例 = {
  1: { xRatio: 0.23, yRatio: 0.25, radiusRatio: 0.05 }, 
  2: { xRatio: 0.37, yRatio: 0.25, radiusRatio: 0.05 }, 
  3: { xRatio: 0.52, yRatio: 0.25, radiusRatio: 0.05 }, 
  4: { xRatio: 0.67, yRatio: 0.25, radiusRatio: 0.05 }, 
  5: { xRatio: 0.82, yRatio: 0.25, radiusRatio: 0.05 }  
};
console.log('待制圆框比例已恢复为原始值');

// 计算实际坐标（根据画布宽高动态计算）
function 计算实际坐标(canvas) {
  const { width, height } = canvas;
  const 实际坐标 = {};
  for (let i = 1; i <= 5; i++) {
    const { xRatio, yRatio, radiusRatio } = 待制圆框比例[i];
    实际坐标[i] = {
      x: width * xRatio,
      y: height * yRatio,
      radius: width * radiusRatio
    };
  }
  return 实际坐标;
}

// 获取圆框配置（传入画布，返回动态坐标）
function 获取圆框配置(index, canvas) {
  if (!canvas) return { x: 0, y: 0, radius: 0 };
  return 计算实际坐标(canvas)[index] || { x: 0, y: 0, radius: 0 };
}

module.exports = {
  计算实际坐标,
  获取圆框配置
};
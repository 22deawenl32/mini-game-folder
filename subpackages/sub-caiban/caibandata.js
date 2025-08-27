// 菜板数据：记录已放置的材料
let 菜板材料 = []; 
// 菜板坐标（与gameann.js保持一致）
const 菜板坐标 = { x: 0.02, y: 0.5, width: 0.38, height: 0.2 }; 

// 对外接口
module.exports = {
  菜板材料,
  菜板坐标,
  放置材料到菜板: function(材料名) {
    // 随机生成菜板范围内的百分比位置（0-1之间）
    const x百分比 = Math.random() * 0.8 + 0.1; // 10%-90% 范围内
    const y百分比 = Math.random() * 0.8 + 0.1; // 10%-90% 范围内
    
    菜板材料.push({
      名称: 材料名,
      x百分比: x百分比,
      y百分比: y百分比,
      id: Date.now() + Math.floor(Math.random() * 1000) // 添加唯一ID便于识别
    });
  },
  从菜板移除材料: function(索引) {
    if (索引 >= 0 && 索引 < 菜板材料.length) {
      const 被移除材料 = 菜板材料.splice(索引, 1)[0];
      return 被移除材料.名称;
    }
    return null;
  },
  清空菜板: function() {
    菜板材料.length = 0; // 修改原数组，而不是创建新数组
    globalThis.需要重新渲染 = true; // 添加强制重渲染
    console.log('菜板已清空并触发重渲染');
  }
};

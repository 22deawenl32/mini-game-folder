// subpackages/sub-keren/krdata.js
// 客人数据模块

// 客人图片列表（相对路径）
const 客人图片列表 = [
  'subpackages/sub-keren/images/keren.png', 
  'subpackages/sub-keren/images/keren.png', 
  'subpackages/sub-keren/images/keren.png',
];

// 座位信息数组
const 座位信息 = [
  {
    坐标: { x: canvas => canvas.width * 0.1, y: canvas => canvas.height * 0.18 },
    类型: '普通座位',
    空闲: true 
  },
  {
    坐标: { x: canvas => canvas.width * 0.35, y: canvas => canvas.height * 0.18 },
    类型: '普通座位',
    空闲: true 
  },
  {
    坐标: { x: canvas => canvas.width * 0.6, y: canvas => canvas.height * 0.18 },
    类型: '普通座位',
    空闲: true 
  }
];

module.exports = {
  客人图片列表,
  座位信息
};
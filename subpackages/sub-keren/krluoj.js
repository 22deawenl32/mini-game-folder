// subpackages/sub-keren/krluoj.js
// 客人逻辑模块
// 负责管理客人进场、点餐、等待、离开等客人相关逻辑

// 使用微信小游戏推荐的相对路径导入
const 数据交互 = require('../../code/game/gamedata.js');
// 移除appState依赖，因为营业状态管理已移至yinyeluoj.js
// const appState = require('../../code/game/appState.js');
const 渲染 = require('../../code/game/gameysxr.js');
const 待制渲染 = require('../sub-daizhi/daizysxr.js');
const 已解锁菜品逻辑 = require('../sub-dish-core/cpmjsjk.js');
const krdata = require('./krdata.js');

// 记录每个座位的客人信息
const 客人信息列表 = [];
for (let i = 0; i < krdata.座位信息.length; i++) {
  客人信息列表.push(null);
}

/**
 * 初始化客人信息列表
 */
function 初始化客人信息列表() {
  for (let i = 0; i < krdata.座位信息.length; i++) {
    客人信息列表[i] = null;
    krdata.座位信息[i].空闲 = true;
  }
}

/**
 * 释放所有座位
 */
function 释放所有座位() {
  for (let i = 0; i < krdata.座位信息.length; i++) {
    客人信息列表[i] = null;
    krdata.座位信息[i].空闲 = true;
  }
}

/**
 * 预加载客人图片
 * @returns {Promise<boolean[]>} 图片加载结果数组
 */
function 预加载客人图片() {
  return Promise.all(krdata.客人图片列表.map(path => {
    return new Promise(resolve => {
      const img = wx.createImage();
      img.src = path;
      img.onload = () => resolve(true);
      img.onerror = () => {
        console.error(`客人图片加载失败: ${path}`);
        resolve(false); // 加载失败也继续执行
      };
    });
  }));
}

/**
 * 客人进场动画
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {HTMLCanvasElement} canvas - 画布元素
 */
function 客人进场动画(ctx, canvas) {
  // 查找空闲座位
  const 空闲座位Index = krdata.座位信息.findIndex(座位 => 座位.空闲);
  if (空闲座位Index === -1) {
    console.log('没有空闲位置，客人无法进场');
    return;
  }

  // 从已解锁菜品中随机选择一个
  const 已解锁菜品 = 已解锁菜品逻辑.获取已解锁菜品();
  if (已解锁菜品.length === 0) {
    console.error('客人进场失败：无已解锁菜品！');
    return;
  }
  
  const 客人带的菜品 = 已解锁菜品逻辑.随机选已解锁菜品();
  const 随机图片路径 = krdata.客人图片列表[Math.floor(Math.random() * krdata.客人图片列表.length)];
  
  const 随机位置 = {
    x: krdata.座位信息[空闲座位Index].坐标.x(canvas),
    y: krdata.座位信息[空闲座位Index].坐标.y(canvas)
  };
  krdata.座位信息[空闲座位Index].空闲 = false;

  const 客人图 = wx.createImage();
  客人图.src = 随机图片路径;

  // 初始大小
  let 初始宽度 = canvas.width * 0.02;
  let 初始高度 = canvas.height * 0.1;
  
  // 目标大小
  const 目标宽度 = canvas.width * 0.15;
  const 目标高度 = canvas.height * 0.25;

  // 动画循环函数
  function 动画循环() {
    if (初始宽度 < 目标宽度 && 初始高度 < 目标高度) {
      // 清除当前客人的绘制区域
      ctx.clearRect(随机位置.x, 随机位置.y, 初始宽度, 初始高度);
      ctx.drawImage(
        客人图,
        随机位置.x,
        随机位置.y,
        初始宽度,
        初始高度
      );
      初始宽度 += (目标宽度 - 初始宽度) / 30; // 30帧动画
      初始高度 += (目标高度 - 初始高度) / 30;
      requestAnimationFrame(动画循环);
    } else {
      // 清除当前客人的绘制区域
      ctx.clearRect(随机位置.x, 随机位置.y, 初始宽度, 初始高度);
      ctx.drawImage(
        客人图,
        随机位置.x,
        随机位置.y,
        目标宽度,
        目标高度
      );
      
      // 绘制客人需求的菜品名称
      ctx.fillStyle = '#333';
      ctx.font = '14px Arial';
      ctx.fillText(客人带的菜品.名称, 随机位置.x, 随机位置.y - 10);
      
      // 记录客人信息
      客人信息列表[空闲座位Index] = {
        img: 客人图,
        x: 随机位置.x,
        y: 随机位置.y,
        width: 目标宽度,
        height: 目标高度,
        需求菜品: 客人带的菜品
      };
      
      // 将客人需求添加到待制队列
      添加客人需求到待制队列(客人带的菜品);
      
      // 设置3分钟后客人消失的定时器
      setTimeout(() => {
        客人消失动画(ctx, canvas, 空闲座位Index);
      }, 3 * 60 * 1000);
    }
  }

  客人图.onload = () => {
    动画循环();
  };
  客人图.onerror = () => console.error(`客人图片加载失败: ${随机图片路径}`);
}

/**
 * 添加客人需求到待制队列
 * @param {Object} 菜品 - 客人需求的菜品
 */
function 添加客人需求到待制队列(菜品) {
  if (!appState.getIsBusinessOpen()) return;
  let 待制数据 = 数据交互.读取本地存储('daizData') || { 当前待制菜品: null, 队列: [] };
  
  // 如果当前没有待制菜品，直接设置
  if (!待制数据.当前待制菜品) {
    待制数据.当前待制菜品 = {
      ...菜品,
      开始时间: Date.now(),
      时间限制: 3 * 60 * 1000 // 3分钟超时
    };
  } else {
    // 否则添加到队列
    待制数据.队列.push({
      ...菜品,
      排队时间: Date.now()
    });
  }
  
  数据交互.写入本地存储('daizData', 待制数据);
  console.log('添加新菜品到待制队列:', 菜品.名称);
}

/**
 * 客人消失动画
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {HTMLCanvasElement} canvas - 画布元素
 * @param {number} 座位Index - 座位索引
 */
function 客人消失动画(ctx, canvas, 座位Index) {
  const 客人信息 = 客人信息列表[座位Index];
  if (!客人信息) return;

  let 初始宽度 = 客人信息.width; 
  let 初始高度 = 客人信息.height; 
  const 目标宽度 = canvas.width * 0.02;
  const 目标高度 = canvas.height * 0.1;

  function 消失动画循环() {
    if (初始宽度 > 目标宽度 && 初始高度 > 目标高度) {
      // 清除当前客人的绘制区域
      ctx.clearRect(客人信息.x, 客人信息.y, 初始宽度, 初始高度);
      ctx.drawImage(
        客人信息.img,
        客人信息.x,
        客人信息.y,
        初始宽度,
        初始高度
      );
      初始宽度 -= (初始宽度 - 目标宽度) / 30; // 30帧动画
      初始高度 -= (初始高度 - 目标高度) / 30;
      requestAnimationFrame(消失动画循环);
    } else {
      // 清除最后一帧
      ctx.clearRect(客人信息.x, 客人信息.y, 初始宽度, 初始高度);
      // 标记该座位空闲
      krdata.座位信息[座位Index].空闲 = true;
      客人信息列表[座位Index] = null;
      
      // 从待制队列中移除该客人的菜品（如果还在队列中）
      更新待制队列(客人信息.需求菜品);
    }
  }

  消失动画循环();
}

/**
 * 更新待制队列（客人离开时调用）
 * @param {Object} 客人菜品 - 客人需求的菜品
 */
function 更新待制队列(客人菜品) {
  let 待制数据 = 数据交互.读取本地存储('daizData') || { 当前待制菜品: null, 队列: [] };
  
  // 如果客人的菜品还在队列中，移除它
  待制数据.队列 = 待制数据.队列.filter(item => item.名称 !== 客人菜品.名称);
  
  // 如果当前没有待制菜品且队列不为空，则从队列中取出第一个
  if (!待制数据.当前待制菜品 && 待制数据.队列.length > 0) {
    待制数据.当前待制菜品 = {
      ...待制数据.队列.shift(),
      开始时间: Date.now(),
      时间限制: 3 * 60 * 1000 // 3分钟超时
    };
  }
  
  数据交互.写入本地存储('daizData', 待制数据);
}

/**
 * 渲染客人
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {HTMLCanvasElement} canvas - 画布元素
 */
function 渲染客人(ctx, canvas) {
  客人信息列表.forEach(客人信息 => {
    if (客人信息) {
      ctx.drawImage(
        客人信息.img,
        客人信息.x,
        客人信息.y,
        客人信息.width,
        客人信息.height
      );
      ctx.fillStyle = '#333';
      ctx.font = '14px Arial';
      ctx.fillText(客人信息.需求菜品.名称, 客人信息.x, 客人信息.y - 10);
    }
  });
}

// 营业流程相关逻辑已移至sub-yinye/yinyeluoj.js
// 客人进场由yinyeluoj.js控制触发

module.exports = {
  预加载客人图片,
  客人进场动画,
  客人消失动画,
  渲染客人,
  添加客人需求到待制队列,
  更新待制队列,
  获取客人信息列表: () => 客人信息列表,
  获取座位信息: () => krdata.座位信息,
  初始化客人信息列表,
  释放所有座位
};
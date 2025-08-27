// cpmjluoj.js
// 菜谱逻辑：初始化、绘制、按钮交互
console.log('cpmjluoj.js 模块开始加载');

try {
  const cpmj数据 = require('./cpmjdata.js');
  console.log('成功加载 cpmj数据 模块');
} catch (e) {
  console.error('加载 cpmj数据 模块失败:', e.message);
}

try {
  const 数据交互 = require('../../code/game/gamedata.js');
  console.log('成功加载 数据交互 模块');
} catch (e) {
  console.error('加载 数据交互 模块失败:', e.message);
}


// 重新声明模块变量
const cpmj数据 = require('./cpmjdata.js');
const 数据交互 = require('../../code/game/gamedata.js');
// 使用明确的相对路径引用，确保在分包环境中正确解析
const 渲染 = require('./cpmjysxr.js');

// 备用方案：如果上述引用失败，尝试使用绝对路径（注释掉）
// try {
//   渲染 = require('../../subpackages/sub-dish-core/cpmjysxr.js');
// } catch (e) {
//   console.error('备用路径加载失败:', e.message);
// }

console.log('cpmjluoj.js 模块加载完成');

function 更新菜谱数据(新数据) {
  Object.assign(cpmj数据, 新数据);
  数据交互.写入本地存储('cpmjData', cpmj数据); // 同步写回缓存
}

// 初始化菜谱（从本地恢复数据）
function 初始化菜谱() {
  const 本地数据 = 数据交互.读取本地存储('cpmjData');
  if (本地数据) {
    更新菜谱数据(本地数据); // 用封装函数赋值
  }
  // 处理初始解锁逻辑
  if (cpmj数据.页面[0].菜品[0].状态 !== "unlocked") {
    cpmj数据.页面[0].菜品[0].状态 = "unlocked";
    cpmj数据.页面[0].菜品[0].熟练度 = 0;
    更新菜谱数据(cpmj数据); // 同步缓存
  }
  
  // 存储到全局，供渲染使用
  globalThis.菜谱浮窗数据 = {
    所有菜谱: cpmj数据.页面.flatMap(page => page.菜品),
    当前页码: 0,
    每页菜品数: 4
  };
}

// 新增：从全局数据获取已解锁菜品（替代重复实现）
function 获取已解锁菜品() {
  return globalThis.菜谱浮窗数据?.所有菜谱?.filter(
    dish => dish.状态 === "unlocked"
  ) || [];
}

// 初始化菜谱浮窗（从 gameann.js 调用）
function 初始化菜谱浮窗() {
  初始化菜谱();
  globalThis.显示菜谱 = true; // 打开弹窗
}

// 绘制菜谱弹窗
async function 绘制菜谱弹窗(ctx, canvas) {
  if (!globalThis.显示菜谱) return;
  
  const 店铺等级 = 数据交互.读取本地存储('店铺等级') || 1;
  const 最大页数 = 店铺等级;
  
  // 绘制菜品列表（异步，因包含图片加载）
  await 渲染.绘制菜品列表(ctx, canvas, cpmj数据.页面[cpmj数据.当前页].菜品);
  // 绘制导航按钮
  渲染.绘制导航按钮(ctx, canvas, cpmj数据.当前页, 最大页数);
}

// 处理学习点击（核心修改：移除自动添加到待制队列的逻辑）
async function 处理学习点击(菜品) {
  if (菜品.状态 === 'locked' && 数据交互.读取本地存储('金钱') >= 1000) {
    // 更新菜品状态（关键：修改后立即同步存储）
    菜品.状态 = 'unlocked';
    菜品.熟练度 = 0;
    数据交互.写入本地存储('cpmjData', cpmj数据); 
    // 触发全局重新渲染
    globalThis.需要重新渲染 = true; 
    // 扣钱逻辑
    数据交互.写入本地存储(
      '金钱', 
      数据交互.读取本地存储('金钱') - 1000
    );
  }
}

// 处理菜谱触摸事件
function 处理菜谱触摸(ctx, canvas, x, y) {
  const 店铺等级 = 数据交互.读取本地存储('店铺等级') || 1;
  const 最大页数 = 店铺等级;
  const 当前菜品列表 = cpmj数据.页面[cpmj数据.当前页].菜品; // 定义菜品列表变量
  
  // 点击关闭按钮
  if (渲染.点击关闭按钮(x, y, canvas)) {
    globalThis.显示菜谱 = false;
    return true;
  }
  
  // 点击上一页
  if (渲染.点击上一页按钮(x, y, canvas) && cpmj数据.当前页 > 0) {
    cpmj数据.当前页--;
    数据交互.写入本地存储('cpmjData', cpmj数据);
    return true;
  }
  
  // 点击下一页
  if (渲染.点击下一页按钮(x, y, canvas) && cpmj数据.当前页 < 最大页数 - 1) {
    cpmj数据.当前页++;
    数据交互.写入本地存储('cpmjData', cpmj数据);
    return true;
  }
  
  // 点击菜品（学习/查看）
  const 菜品索引 = 渲染.判断点击哪个菜品(x, y, canvas);
  if (菜品索引 !== -1) {
    const 当前菜品 = 当前菜品列表[菜品索引]; // 使用定义的菜品列表
    if (当前菜品.状态 === "locked") {
      // 学习菜品逻辑
      const 玩家金钱 = 数据交互.读取本地存储('金钱') || 0;
      if (玩家金钱 >= 1000) {
        wx.showModal({
          title: '学习菜品',
          content: `确定花费1000$学习${当前菜品.名称}？`,
          success(res) {
            if (res.confirm) {
              处理学习点击(当前菜品);
              // 学习成功后重绘界面
              绘制菜谱弹窗(ctx, canvas);
            }
          }
        });
      } else {
        wx.showToast({ title: '金钱不足（需1000$）', icon: 'none' });
      }
    } else {
      // 处理已解锁菜品的点击
      cpmj数据.显示详情 = true;
      cpmj数据.选中菜品 = 菜品索引;
      绘制菜谱弹窗(ctx, canvas);
    }
    return true;
  }
  
  return false;
}

// 更新菜品熟练度
function 更新菜品熟练度(菜品名称, 获得好评) {
  const 所有菜谱 = cpmj数据.页面.flatMap(page => page.菜品);
  const 目标菜品 = 所有菜谱.find(菜品 => 菜品.名称 === 菜品名称);
  
  if (目标菜品 && 目标菜品.状态 === "unlocked" && 获得好评) {
    目标菜品.熟练度 = Math.min(100, 目标菜品.熟练度 + 20);
    数据交互.写入本地存储('cpmjData', cpmj数据);
    return true;
  }
  return false;
}

// 检查是否所有1级菜品达到5星
function 检查所有菜品5星() {
  const level1菜品 = cpmj数据.页面[0].菜品;
  return level1菜品.every(菜品 => 
    菜品.状态 === "unlocked" && 菜品.熟练度 >= 100
  );
}

function getLevel1Dishes() {
  return cpmj数据.页面[0]?.菜品 || [];
}

// 定义获取所有菜谱函数
function 获取所有菜谱() {
  return cpmj数据.页面.flatMap(page => page.菜品);
}

module.exports = {
  初始化菜谱,
  初始化菜谱浮窗,
  绘制菜谱弹窗,
  处理菜谱触摸,
  更新菜品熟练度,
  检查所有菜品5星,
  getLevel1Dishes,
  获取所有菜谱, // 给yinye,上待制框用的
  获取已解锁菜品
};
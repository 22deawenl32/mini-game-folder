// code/cantingshengji/shengji.js
const 数据交互 = require('../game/gamedata.js');
let cpmj逻辑 = null;

// 导出模块接口
module.exports = {
  ensureCpmjLoaded: ensureCpmjLoaded,
  检查升级条件: 检查升级条件,
  点击升级按钮: 点击升级按钮
};

// 加载sub-dish-core分包以获取cpmj逻辑
console.log('shengji.js: 开始加载sub-dish-core分包...');

// 确保cpmj逻辑已加载的Promise
const 加载cpmj逻辑 = new Promise((resolve, reject) => {
  wx.loadSubpackage({
    name: 'sub-dish-core',
    success: (res) => {
      console.log('shengji.js: sub-dish-core分包加载成功:', res);
      try {
        cpmj逻辑 = require('../../subpackages/sub-dish-core/cpmjluoj.js');
        console.log('shengji.js 成功加载 cpmj逻辑 模块');
        resolve(cpmj逻辑);
      } catch (error) {
        console.error('shengji.js 加载cpmj逻辑模块失败:', error);
        reject(error);
      }
    },
    fail: (err) => {
      console.error('shengji.js: sub-dish-core分包加载失败:', err);
      reject(err);
    }
  });
});

// 确保cpmj逻辑已加载的辅助函数
function ensureCpmjLoaded() {
  return 加载cpmj逻辑;
}

// 全局状态（控制弹窗显示）
globalThis.显示升级提示 = false;
globalThis.显示升级交易 = false;

/**
 * 检查是否满足升级条件（1级菜品全5星熟练度）
 * @returns {Promise<boolean>} 是否满足条件
 */
async function 检查升级条件() {
  try {
    // 确保cpmj逻辑已加载
    await ensureCpmjLoaded();
    
    const 店铺等级 = 数据交互.读取本地存储('店铺等级') || 1;
    // 获取1级菜品列表
    const level1菜品 = cpmj逻辑.getLevel1Dishes() || [];
    
    // 升级条件：至少4个1级菜品，且均已解锁并达到5星熟练度（100）
    return level1菜品.length >= 4 && 
           level1菜品.every(菜品 => 
             菜品.状态 === "unlocked" && 菜品.熟练度 === 100
           );
  } catch (error) {
    console.error('检查升级条件失败:', error);
    return false;
  }
}

/**
 * 点击升级按钮触发逻辑：显示对应弹窗
 */
async function 点击升级按钮() {
  try {
    const 满足条件 = await 检查升级条件();
    
    if (满足条件) {
      // 满足条件：显示交易弹窗（原生）
      显示交易弹窗();
    } else {
      // 不满足条件：显示提示弹窗（原生）
      显示提示弹窗();
    }
  } catch (error) {
    console.error('点击升级按钮失败:', error);
    wx.showToast({
      title: '升级失败，请稍后重试',
      icon: 'none'
    });
  }
}

/**
 * 显示升级条件提示弹窗（原生）
 */
function 显示提示弹窗() {
  wx.showModal({
    title: '升级条件未满足',
    content: '请集齐每个菜品的5次好评\n4个1级菜品熟练度达5星\n再点击升级按钮',
    showCancel: false,
    confirmText: '知道了',
    success: () => {
      globalThis.显示升级提示 = false; // 关闭提示状态
    }
  });
  // 更新全局状态（供外部判断）
  globalThis.显示升级提示 = true;
}

/**
 * 显示升级交易弹窗（原生，支持输入价格）
 */
function 显示交易弹窗() {
  wx.showModal({
    title: '店铺升级',
    content: '神秘买家："我想买你这个店，你出个价。"',
    editable: true, // 允许输入价格
    placeholderText: '请输入价格（5000以下可交易）',
    confirmText: '确认出价',
    cancelText: '取消',
    success: (res) => {
      if (res.confirm && res.content) {
        // 处理用户输入的价格
        const 价格 = parseInt(res.content);
        处理交易价格(价格);
      }
      globalThis.显示升级交易 = false; // 关闭交易状态
    }
  });
  // 更新全局状态（供外部判断）
  globalThis.显示升级交易 = true;
}

/**
 * 处理用户输入的交易价格
 * @param {number} 价格 - 用户输入的店铺售价
 */
function 处理交易价格(价格) {
  if (价格 <= 5000 && !isNaN(价格)) {
    // 价格符合条件：交易成功
    wx.showModal({
      title: '交易成功',
      content: '如果您可以帮我宣传，我就给您双倍金额',
      confirmText: '帮宣传',
      cancelText: '狠心拒绝',
      success: (res) => {
        // 计算奖励金额（宣传则双倍）
        const 基础奖励 = 价格;
        const 最终奖励 = res.confirm ? 基础奖励 * 2 : 基础奖励;
        
        // 更新店铺等级和金钱
        const 旧等级 = 数据交互.读取本地存储('店铺等级') || 1;
        const 新等级 = 旧等级 + 1;
        const 等级名称列表 = ['走鬼档', '街铺', '商超铺', '连锁分铺', '1星品牌餐馆', '2星品牌餐馆', '3星品牌餐馆', '4星品牌餐馆', '5星品牌餐馆', '餐饮集团'];
        const 新等级名称 = 等级名称列表[新等级 - 1] || `等级${新等级}`;
        
        // 存储更新后的数据
        数据交互.写入本地存储('店铺等级', 新等级);
        数据交互.写入本地存储('店铺名称', 新等级名称);
        数据交互.写入本地存储('金钱', (数据交互.读取本地存储('金钱') || 0) + 最终奖励);
        
        // 显示成功提示
        wx.showToast({
          title: `升级为${新等级名称}！`,
          icon: 'success',
          duration: 2000
        });
        
        // 触发分享（如果用户选择帮宣传）
        if (res.confirm) {
          wx.shareAppMessage({
            title: '我升级了店铺，快来看看吧！',
            path: '/pages/index/index'
          });
        }
      }
    });
  } else {
    // 价格过高：提示重新输入
    wx.showModal({
      title: '价格过高',
      content: '太贵了，再少点吧（5000以下可交易）',
      showCancel: false,
      confirmText: '重新输入',
      success: () => {
        显示交易弹窗(); // 重新显示交易弹窗
      }
    });
  }
}

/**
 * 绘制升级界面（保留空实现，避免外部调用报错）
 * 注：原生弹窗无需Canvas绘制，此函数仅为兼容原有调用逻辑
 */
function 绘制升级界面(ctx, canvas) {
  // 空实现（原生弹窗已替代Canvas绘制）
}

// 已在文件开头导出所有方法
// module.exports = {
//   检查升级条件: 检查升级条件,
//   点击升级按钮: 点击升级按钮,
//   处理升级交易: 处理交易价格, // 兼容原有调用，实际逻辑已整合到弹窗回调
//   绘制升级界面: 绘制升级界面
// };
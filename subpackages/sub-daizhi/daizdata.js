// code/daizhi/daizdata.js
// 从subpackages/sub-daizhi到code/game目录需要两级../ (sub-daizhi→subpackages→项目根目录→code/game)
const 数据交互 = require('../../code/game/gamedata.js');
const cpmj数据 = require('../sub-dish-core/cpmjdata.js');  // 从subpackages/sub-daizhi到subpackages/sub-dish-core目录需要一级../
// 从subpackages/sub-daizhi到code/game目录需要两级../
const appState = require('../../code/game/appState.js');

// 初始化待制数据
function 安全初始化待制数据() {
  // 优先读取本地存储
  let 待制数据 = 数据交互.读取本地存储('daizData');
  const isFirstLogin = 数据交互.读取本地存储('isFirstLogin') === true;
  const isFirstLoginDone = 数据交互.读取本地存储('isFirstLoginDone') === true;

  // 确保首次登录标记在游戏进行后正确更新
  if (isFirstLogin && appState.getGameStarted() === true) {
    标记首登流程完成();
  }

  try {
    // 检查是否为首次登录且未完成
    if (isFirstLogin && !isFirstLoginDone) {
      console.log('检测到首登流程未完成，强制清空旧待制数据');
      // 强制清空旧数据
      throw new Error('首登流程中，强制初始化待制数据');
    }

    // 检查数据是否存在且结构有效
    if (!待制数据 || typeof 待制数据 !== 'object') {
      throw new Error('待制数据不存在或不是对象');
    }

    // 数据结构不完整时，重新初始化
    if (!待制数据.currentDish) {
      throw new Error('currentDish不存在');
    }

    // 检查currentDish是否包含必要字段
    if (!待制数据.currentDish.名称) {
      throw new Error('菜品名称缺失');
    }

    console.log('待制数据校验通过，当前菜品:', 待制数据.currentDish.名称);
  } catch (error) {
    console.info('待制数据需要初始化或重置:', error.message);

    // 直接从cpmj数据中获取已解锁菜品
    let 已解锁菜品 = [];
    try {
      已解锁菜品 = cpmj数据.页面
        .flatMap(page => Array.isArray(page.菜品) ? page.菜品 : [])
        .filter(dish => dish?.状态 === "unlocked");
      console.log('已解锁菜品数量:', 已解锁菜品.length);
    } catch (e) {
      console.error('获取已解锁菜品失败:', e);
    }

    // 如果没有已解锁菜品或获取失败，使用默认菜品
    let initialDish = null;
    if (已解锁菜品.length > 0) {
        // 改进随机选择逻辑：先打乱数组，再选择第一个元素
      const shuffled = Array.from(已解锁菜品).sort(() => 0.5 - Math.random());
      initialDish = {
        ...shuffled[0],
        startTime: Date.now(),
        timeLimit: 3 * 60 * 1000,
        isFirstDish: isFirstLogin && !isFirstLoginDone // 首次登录且未完成标记
      };
      console.log('初始化菜品:', initialDish.名称, '首登标记:', initialDish.isFirstDish);
    } else {
      // 即使没有已解锁菜品，也提供一个默认结构
      initialDish = {
        名称: '默认菜品',
        状态: 'unlocked',
        熟练度: 0,
        价格: 10,
        食材: [],
        startTime: Date.now(),
        timeLimit: 3 * 60 * 1000,
        isFirstDish: isFirstLogin && !isFirstLoginDone
      };
      console.warn('没有找到已解锁菜品，使用默认菜品');
    }

    // 首登流程中，确保队列为空
    const queue = isFirstLogin && !isFirstLoginDone ? [] : (待制数据?.queue || []);
    console.log('初始化队列长度:', queue.length);

    待制数据 = {
      currentDish: initialDish,
      queue: queue,
      version: '1.2' // 更新版本号
    };

    try {
      数据交互.写入本地存储('daizData', 待制数据);
      console.log('待制数据已保存到本地存储');
    } catch (e) {
      console.error('保存待制数据失败:', e);
    }
  }

  return 待制数据;
}

// 标记首登流程完成
function 标记首登流程完成() {
  if (数据交互.读取本地存储('isFirstLogin') === true && 数据交互.读取本地存储('isFirstLoginDone') !== true) {
    数据交互.写入本地存储('isFirstLoginDone', true);
    console.log('首登流程已完成，标记为已完成');
  }
}

// 检查当前菜品是否超时
function 检查超时() {
  const 待制数据 = 数据交互.读取本地存储('daizData') || {};
  if (!待制数据.currentDish) return false;

  // 关键：首登自吃菜（isFirstDish: true）跳过超时检查
  if (待制数据.currentDish.isFirstDish) {
    return false;
  }
  const 剩余时间 = 待制数据.currentDish.timeLimit - (Date.now() - 待制数据.currentDish.startTime);
  return 剩余时间 <= 0;
}

// 重置当前菜品
function 重置当前菜品() {
  const 待制数据 = 数据交互.读取本地存储('daizData') || {};
  待制数据.currentDish = null;
  
  // 判断是否为营业状态
  const isFirstLoginDone = 数据交互.读取本地存储('isFirstLoginDone') === true;
  const 是营业状态 = appState.getIsBusinessOpen() && isFirstLoginDone;
  console.log('重置当前菜品 - 营业状态:', 是营业状态);
  
  // 只有在营业状态下，才从队列中取出下一个菜品
  if (是营业状态 && 待制数据.队列 && 待制数据.队列.length > 0) {
    const nextDish = 待制数据.队列.shift();
    待制数据.currentDish = Object.assign({}, nextDish, {
      startTime: Date.now(),
      timeLimit: 3 * 60 * 1000,
      isFirstDish: false // 明确标记为营业菜品
    });
    console.log('从队列中取出下一个菜品:', 待制数据.currentDish.名称);
  }
  
  数据交互.写入本地存储('daizData', 待制数据);
  return true;
}

// 完成当前菜品
function 完成当前菜品() {
  const 待制数据 = 数据交互.读取本地存储('daizData') || {};
  if (!待制数据.currentDish) return false;
  
  // 完成菜品的逻辑...
  const 完成的菜品 = 待制数据.currentDish;
  // 如果是首登菜品，完成后设置首登完成标记
  if (完成的菜品.isFirstDish) {
    数据交互.写入本地存储('isFirstLogin', false); // 清除全局首登状态
    数据交互.写入本地存储('isFirstLoginDone', true); // 设置首登完成标记
    console.log('首登菜品已完成，标记首登流程结束');
    // 首登完成，由玩家手动点击营业按钮开始营业
    console.log('首登完成，请手动点击营业按钮开始营业');
  }
  // 重置当前菜品
  重置当前菜品();
  
  // 返回完成的菜品信息
  return 完成的菜品;
}

// 客人随机点单
// 客人随机点单
function 客人随机点单() {
  // 直接从cpmj数据中获取已解锁菜品
  let 已解锁菜品 = [];
  try {
    // 确保cpmj数据结构正确
    if (cpmj数据 && Array.isArray(cpmj数据.页面)) {
      已解锁菜品 = cpmj数据.页面
        .flatMap(page => Array.isArray(page.菜品) ? page.菜品 : [])
        .filter(dish => dish?.状态 === "unlocked");
    } else {
      console.warn('cpmj数据格式异常，无法获取已解锁菜品');
    }
  } catch (error) {
    console.error('获取已解锁菜品失败:', error);
    已解锁菜品 = []; // 出错时确保是数组
  }

  // 检查数组有效性
  if (!Array.isArray(已解锁菜品) || 已解锁菜品.length === 0) {
    console.warn('没有可用的已解锁菜品，无法点单');
    return null;
  }
  
  // 随机选择一个菜品
  const 随机菜品 = 已解锁菜品[Math.floor(Math.random() * 已解锁菜品.length)];
  // 添加到待制队列
  let 待制数据 = 数据交互.读取本地存储('daizData') || { currentDish: null, 队列: [] };
  
  // 确保待制数据结构安全
  if (typeof 待制数据 !== 'object' || 待制数据 === null) {
    待制数据 = { currentDish: null, 队列: [] };
  }
  // 确保队列是数组
  if (!Array.isArray(待制数据.队列)) {
    待制数据.队列 = [];
  }
  
  // 仅在营业状态下添加
  const isFirstLoginDone = 数据交互.读取本地存储('isFirstLoginDone') === true;
  const 是营业状态 = appState.getIsBusinessOpen() && isFirstLoginDone;
  console.log('是否营业状态:', 是营业状态, '首登完成:', isFirstLoginDone);
  
  if (是营业状态) {
    if (!待制数据.currentDish) {
      // 如果当前没有待制菜品，直接设置
      待制数据.currentDish = Object.assign({}, 随机菜品, {
        startTime: Date.now(),
        timeLimit: 3 * 60 * 1000,
        isFirstDish: false // 标记为营业菜品
      });
      // 设置appState中的待制菜品
      appState.set待制菜品(待制数据.currentDish);
      console.log('设置新的当前待制菜品:', 随机菜品.名称);
    } else {
      // 否则添加到队列，限制最大长度
      if (待制数据.队列.length < 4) {
        待制数据.队列.push(Object.assign({}, 随机菜品, {
          排队时间: Date.now(),
          isFirstDish: false
        }));
        console.log('添加菜品到队列:', 随机菜品.名称, '队列长度:', 待制数据.队列.length);
      } else {
        console.log('队列已满，无法添加新菜品');
      }
    }
    
    数据交互.写入本地存储('daizData', 待制数据);
  } else {
    console.log('非营业状态，不生成新菜品');
  }
  
  return 随机菜品;
}


// 获取当前待制菜品
function 获取当前待制菜品() {
  const 待制数据 = 安全初始化待制数据();
  return 待制数据.currentDish || null;
}

// 初始化自己吃的菜（首登逻辑）
async function 初始化自己吃的菜() {
  const 今天吃的菜 = 数据交互.读取本地存储('今天吃的菜');
  // 直接从cpmj数据中获取已解锁菜品
  const 已解锁菜品 = cpmj数据.页面
    .flatMap(page => Array.isArray(page.菜品) ? page.菜品 : [])
    .filter(dish => dish?.状态 === "unlocked");
  const 目标菜品 = 已解锁菜品.find(dish => dish.名称 === 今天吃的菜);

  if (目标菜品) {
    let 待制数据 = 数据交互.读取本地存储('daizData') || { currentDish: null, 队列: [] };
    待制数据.currentDish = Object.assign({}, 目标菜品, {
        startTime: Date.now(),
        isFirstDish: true  // 添加首登菜品标记
      });
    // 设置appState中的待制菜品
    appState.set待制菜品(待制数据.currentDish);
    数据交互.写入本地存储('daizData', 待制数据);
    console.log('首登初始化菜品:', 目标菜品.名称);
  }
}

// 导出所有方法
module.exports = {
  安全初始化待制数据,
  检查超时,
  重置当前菜品,
  完成当前菜品,
  客人随机点单,
  初始化自己吃的菜,
  获取当前待制菜品
};
// 刀按钮切菜游戏数据交互文件
// 分包引用主包模块必须使用绝对路径
// 修复路径层级和模块位置
const 数据交互 = require('../../code/game/gamedata.js');
const cpmj数据 = require('../../subpackages/sub-dish-core/cpmjdata.js');
const 事件总线 = require('../../code/common/eventBus.js');

// 声明材料库数据变量，稍后异步加载
let 材料库数据 = null;

// 异步加载材料库数据模块
function 加载材料库数据() {
  if (!材料库数据) {
    return new Promise((resolve, reject) => {
      wx.loadSubpackage({
        name: 'sub-clk',
        success: () => {
          try {
            材料库数据 = require('../../subpackages/sub-clk/clkdata.js');
            console.log('daodata.js: 成功加载材料库数据模块');
            resolve(材料库数据);
          } catch (error) {
            console.error('daodata.js: 加载材料库数据模块失败:', error);
            reject(error);
          }
        },
        fail: (err) => {
          console.error('daodata.js: 加载sub-clk分包失败:', err);
          reject(err);
        }
      });
    });
  }
  return Promise.resolve(材料库数据);
}

// 确保材料库数据已加载
async function ensure材料库数据Loaded() {
  if (!材料库数据) {
    await 加载材料库数据();
  }
  return 材料库数据;
}

// 切菜游戏数据
let 切菜数据 = {
  当前菜品: null,
  需要切的食材: {},
  已切的食材: {},
  游戏状态: 'ready', // ready, playing, finished
  得分: 0
};

// 初始化切菜游戏数据
async function 初始化切菜数据(菜品名) {
  try {
    // 确保材料库数据已加载
    await ensure材料库数据Loaded();

    // 查找对应菜品
    const 菜品 = cpmj数据.页面.flatMap(page => page.菜品).find(item => item.名称 === 菜品名);
    if (!菜品) {
      console.error(`未找到菜品: ${菜品名}`);
      return false;
    }

  切菜数据 = {
    当前菜品: 菜品名,
    需要切的食材: { ...菜品.食材刀数 },
    已切的食材: 菜品.食材.reduce((acc, item) => {
      acc[item] = 0;
      return acc;
    }, {}),
    游戏状态: 'playing',
    得分: 0
  };

  return true;
  } catch (error) {
    console.error('初始化切菜数据失败:', error);
    return false;
  }
}

// 更新食材切制次数
function 更新切菜次数(食材名) {
  if (切菜数据.游戏状态 !== 'playing') return false;
  if (!切菜数据.需要切的食材[食材名]) return false;

  切菜数据.已切的食材[食材名] += 1;

  // 检查是否达到要求次数
  if (切菜数据.已切的食材[食材名] >= 切菜数据.需要切的食材[食材名]) {
    切菜数据.已切的食材[食材名] = 切菜数据.需要切的食材[食材名];
  }

  // 计算得分
  计算得分();

  return true;
}

// 计算当前得分
function 计算得分() {
  let 总分 = 0;
  let 满分 = 0;

  Object.keys(切菜数据.需要切的食材).forEach(食材名 => {
    const 需要次数 = 切菜数据.需要切的食材[食材名];
    const 已切次数 = 切菜数据.已切的食材[食材名];

    满分 += 需要次数 * 10;
    总分 += Math.min(已切次数, 需要次数) * 10;
  });

  切菜数据.得分 = Math.round((总分 / 满分) * 100);
}

// 检查游戏是否完成
function 检查游戏完成() {
  const 完成 = Object.keys(切菜数据.需要切的食材).every(食材名 => {
    return 切菜数据.已切的食材[食材名] >= 切菜数据.需要切的食材[食材名];
  });
  
  // 如果游戏完成，保存得分到本地存储
  if (完成 && 切菜数据.游戏状态 !== 'finished') {
    切菜数据.游戏状态 = 'finished';
    数据交互.写入本地存储('切菜得分', 切菜数据.得分);
    console.log(`切菜游戏完成，得分: ${切菜数据.得分} 已保存到本地存储`);
  }
  
  return 完成;
}

// 获取切菜游戏数据
function 获取切菜数据() {
  return { ...切菜数据 };
}

// 更新切菜得分
function 更新切菜得分(新得分) {
  切菜数据.得分 = 新得分;
  // 如果游戏未完成，更新游戏状态为完成
  if (切菜数据.游戏状态 !== 'finished') {
    切菜数据.游戏状态 = 'finished';
  }
  // 将得分写入本地存储
  数据交互.写入本地存储('切菜得分', 新得分);
  console.log(`切菜得分已更新为: ${新得分} 并保存到本地存储`);
  // 触发切菜得分更新事件
  事件总线.emit('切菜得分更新', 新得分);
}

// 重置切菜游戏数据
function 重置切菜数据() {
  切菜数据 = {
    当前菜品: null,
    需要切的食材: {},
    已切的食材: {},
    游戏状态: 'ready',
    得分: 0
  };
}

module.exports = {
  初始化切菜数据,
  更新切菜次数,
  计算得分,
  检查游戏完成,
  获取切菜数据,
  重置切菜数据,
  更新切菜得分
};
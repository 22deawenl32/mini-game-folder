// 按钮系统模块 - gameann.js




// 引入数据交互模块
const 数据交互 = require('./gamedata.js');
const 升级逻辑 = require('../cantingshengji/shengji.js');
// 声明待制逻辑变量，稍后通过分包加载
let 待制逻辑 = null;
// 声明菜板数据变量，稍后通过分包加载
let 菜板数据 = null;
// 声明菜板逻辑变量，稍后通过分包加载
let 菜板逻辑 = null;

// 异步加载cpmj逻辑模块
let cpmj逻辑 = null;
// 异步加载营业逻辑模块
let 营业逻辑 = null;
let 暂停逻辑 = null;

// 初始化分包加载
(function() {
  // 先加载sub-clk分包（被sub-caiban和sub-cook依赖）
  console.log('gameann.js: 开始加载sub-clk分包...');
  wx.loadSubpackage({
    name: 'sub-clk',
    success: (clkRes) => {
      console.log('gameann.js: sub-clk分包加载成功:', clkRes);
      try {
        // 加载材料库模块
        const 材料库模块 = require('../../subpackages/sub-clk/clkdata.js');
        console.log('gameann.js: 成功引用clkdata.js');
        // 获取材料库数据
        const 材料库数据 = 材料库模块.获取所有材料();
      } catch (err) {
        console.error('gameann.js: 引用clkdata.js失败:', err);
      }

      // 加载sub-daizhi分包以获取待制逻辑和坐标
      console.log('gameann.js: 开始加载sub-daizhi分包...');
      wx.loadSubpackage({
        name: 'sub-daizhi',
        success: (res) => {
          console.log('gameann.js: sub-daizhi分包加载成功:', res);
          try {
            待制逻辑 = require('../../subpackages/sub-daizhi/daizluoj.js');
            待制坐标 = require('../../subpackages/sub-daizhi/daizzuob.js');
            console.log('gameann.js 成功加载 待制逻辑 和 待制坐标 模块');
          } catch (error) {
            console.error('gameann.js 加载待制模块失败:', error);
          }
        },
        fail: (err) => {
          console.error('gameann.js: sub-daizhi分包加载失败:', err);
        }
      });

      // 加载sub-caiban分包（依赖sub-clk）
      console.log('gameann.js: 开始加载sub-caiban分包...');
      wx.loadSubpackage({
        name: 'sub-caiban',
        success: (res) => {
          console.log('gameann.js: sub-caiban分包加载成功:', res);
          try {
            菜板数据 = require('../../subpackages/sub-caiban/caibandata.js');
            菜板逻辑 = require('../../subpackages/sub-caiban/caibanluoj.js');
            globalThis.菜板数据 = 菜板数据; // 暴露到全局供其他模块访问
            globalThis.菜板逻辑 = 菜板逻辑; // 暴露菜板逻辑到全局
            console.log('gameann.js: 成功引用caibandata.js和caibanluoj.js并绑定到全局');
            
            // 当sub-caiban分包加载成功后，再加载sub-cook分包
            console.log('gameann.js: 开始加载sub-cook分包...');
            wx.loadSubpackage({
              name: 'sub-cook',
              success: (res) => {
                console.log('gameann.js: sub-cook分包加载成功:', res);
                try {
                  切菜数据 = require('../../subpackages/sub-cook/daodata.js');
                  console.log('gameann.js: 成功引用daodata.js');
                  
                  // 引用daoluoj.js模块
                  切菜逻辑 = require('../../subpackages/sub-cook/daoluoj.js');
                  console.log('gameann.js: 成功引用daoluoj.js');
                  
                  // 调用初始化依赖模块函数
                  if (typeof 切菜逻辑 !== 'undefined' && typeof 切菜逻辑.初始化依赖模块 === 'function') {
                    // 延迟100ms调用，确保所有依赖模块都已加载完成
                    setTimeout(() => {
                      切菜逻辑.初始化依赖模块()
                        .then(({ 菜板数据, 材料库数据 }) => {
                          console.log('gameann.js: 切菜逻辑依赖模块初始化成功');
                          // 缓存初始化成功的依赖模块
                          globalThis.切菜依赖模块 = { 菜板数据, 材料库数据 };
                        })
                        .catch((error) => {
                          console.error('gameann.js: 切菜逻辑依赖模块初始化失败:', error);
                          // 重试机制：1秒后重试
                          setTimeout(() => {
                            切菜逻辑.初始化依赖模块()
                              .then(({ 菜板数据, 材料库数据 }) => {
                                console.log('gameann.js: 切菜逻辑依赖模块重试初始化成功');
                                globalThis.切菜依赖模块 = { 菜板数据, 材料库数据 };
                              })
                              .catch((retryError) => {
                                console.error('gameann.js: 切菜逻辑依赖模块重试初始化也失败:', retryError);
                              });
                          }, 1000);
                        });
                    }, 100);
                  } else {
                    console.error('gameann.js: 切菜逻辑或初始化依赖模块函数不存在');
                    // 尝试重新引用切菜逻辑模块
                    setTimeout(() => {
                      try {
                        切菜逻辑 = require('../../subpackages/sub-cook/daoluoj.js');
                        console.log('gameann.js: 重新引用daoluoj.js成功');
                        if (typeof 切菜逻辑.初始化依赖模块 === 'function') {
                          切菜逻辑.初始化依赖模块()
                            .then(({ 菜板数据, 材料库数据 }) => {
                              console.log('gameann.js: 重新引用后切菜逻辑依赖模块初始化成功');
                              globalThis.切菜依赖模块 = { 菜板数据, 材料库数据 };
                            })
                            .catch((error) => {
                              console.error('gameann.js: 重新引用后切菜逻辑依赖模块初始化失败:', error);
                            });
                        }
                      } catch (e) {
                        console.error('gameann.js: 重新引用daoluoj.js失败:', e);
                      }
                    }, 500);
                  }
                } catch (err) {
                  console.error('gameann.js: 引用模块失败:', err);
                }
              },
              fail: (err) => {
                console.error('gameann.js: sub-cook分包加载失败:', err);
              }
            });
          } catch (err) {
            console.error('gameann.js: 引用caibandata.js失败:', err);
          }
        },
        fail: (err) => {
          console.error('gameann.js: sub-caiban分包加载失败:', err);
        }
      });

      // 加载sub-dish-core分包以获取cpmj逻辑和dishSpriteConfig
      console.log('gameann.js: 开始加载sub-dish-core分包...');
      wx.loadSubpackage({
        name: 'sub-dish-core',
        success: (res) => {
          console.log('gameann.js: sub-dish-core分包加载成功:', res);
          try {
            // 先加载cpmjysxr.js，确保它在cpmjluoj.js之前加载
            const cpmjysxr = require('../../subpackages/sub-dish-core/cpmjysxr.js');
            console.log('gameann.js: 成功引用cpmjysxr.js');

            // 延迟加载cpmjluoj.js，确保cpmjysxr.js已完全加载
            setTimeout(() => {
              try {
                cpmj逻辑 = require('../../subpackages/sub-dish-core/cpmjluoj.js');
                dishSpriteConfig = require('../../subpackages/sub-dish-core/dishSpriteConfig.js');
                console.log('gameann.js 成功加载 cpmj逻辑 和 dishSpriteConfig 模块');
              } catch (error) {
                console.error('gameann.js 加载cpmj逻辑模块失败:', error);
                // 重试机制
                setTimeout(() => {
                  try {
                    cpmj逻辑 = require('../../subpackages/sub-dish-core/cpmjluoj.js');
                    dishSpriteConfig = require('../../subpackages/sub-dish-core/dishSpriteConfig.js');
                    console.log('gameann.js 重试加载 cpmj逻辑 和 dishSpriteConfig 模块成功');
                  } catch (retryError) {
                    console.error('gameann.js 重试加载cpmj逻辑模块失败:', retryError);
                  }
                }, 1000);
              }
            }, 500);
          } catch (error) {
            console.error('gameann.js 加载cpmjysxr模块失败:', error);
          }
        },
        fail: (err) => {
          console.error('gameann.js: sub-dish-core分包加载失败:', err);
        }
      });

      // 加载sub-keren分包以获取客人逻辑（原营业逻辑已整合到sub-keren）
      console.log('gameann.js: 开始加载sub-keren分包...');
      // 先加载 sub-keren 分包
      wx.loadSubpackage({
        name: 'sub-keren',
        success: (res) => {
          console.log('gameann.js: sub-keren分包加载成功:', res);
          try {
            // 分包加载成功后引用客人逻辑模块
            营业逻辑 = require('../../subpackages/sub-keren/krluoj.js');
            console.log('gameann.js 成功加载 营业逻辑(客人逻辑) 模块');
            
            // 再加载 sub-yinye 分包
            wx.loadSubpackage({
              name: 'sub-yinye',
              success: (yinyeRes) => {
                console.log('gameann.js: sub-yinye分包加载成功:', yinyeRes);
                try {
                  暂停逻辑 = require('../../subpackages/sub-yinye/zantyinyluoj.js');
                  console.log('gameann.js 成功加载 暂停逻辑 模块');
                } catch (yinyeError) {
                  console.error('gameann.js 加载暂停逻辑模块失败:', yinyeError);
                }
              },
              fail: (yinyeFail) => {
                console.error('gameann.js: sub-yinye分包加载失败:', yinyeFail);
              }
            });
          } catch (error) {
            console.error('gameann.js 加载营业逻辑(客人逻辑)模块失败:', error);
          }
        },
        fail: (err) => {
          console.error('gameann.js: sub-keren分包加载失败:', err);
        }
      });
    },
    fail: (err) => {
      console.error('gameann.js: sub-clk分包加载失败:', err);
    }
  });
})();

// 确保cpmj逻辑模块已加载的辅助函数
function ensureCpmjLoaded() {
  if (!cpmj逻辑) {
    throw new Error('cpmj逻辑模块尚未加载完成，请等待分包加载成功后再使用');
  }
  return cpmj逻辑;
}
// 待制坐标将在sub-daizhi分包加载成功后初始化
let 待制坐标 = null;
const appState = require('./appState.js'); 
const 图片加载器 = require('./imageLoader.js');
const 事件总线 = require('../common/eventBus.js');

// 🔥 所有按钮的坐标、文字、功能配置（新增了3个游戏按钮）
// sub-cook分包已在sub-caiban分包加载成功后加载，此处不再重复加载
let 切菜数据;
let 切菜逻辑;
// 声明dishSpriteConfig变量，稍后在分包加载成功后引用
let dishSpriteConfig = null;

// 确保切菜逻辑已加载的辅助函数
function ensureCuttingLogicLoaded() {
  if (!切菜逻辑) {
    throw new Error('切菜逻辑模块尚未加载完成，请等待分包加载成功后再使用');
  }
  return 切菜逻辑;
}
// 修复路径引用问题
const 首登逻辑 = require('../common/shoudenLogic.js');

const btnConfig = {
  道具: { x: 0.01, y: 0.02, width: 0.18, height: 0.08, text: '道具', action: 'daoju' },
  材料库: { x: 0.53, y: 0.02, width: 0.18, height: 0.08, text: '材料库', action: 'cailiaoku' },
  // 新增：3个游戏入口按钮
  射击游戏: { x: 0.01, y: 0.3, width: 0.15, height: 0.06, text: '(肉类)', action: 'shejigame' },
  挖菜游戏: { x: 0.01, y: 0.37, width: 0.15, height: 0.06, text: '(蔬菜调味料)', action: 'wacaigame' },
  钓海鲜: { x: 0.01, y: 0.43, width: 0.15, height: 0.06, text: '海鲜(解锁)', action: 'diaohaiyang' },
  // 原有按钮
  切菜: { x: 0.07, y: 0.7, width: 0.25, height: 0.15, text: '切菜', action: 'daocai' },
  菜谱: { x: 0.009, y: 0.9, width: 0.07, height: 0.09, text: '菜谱', action: 'cpmj' },
  纪念册: { x: 0.09, y: 0.9, width: 0.07, height: 0.09, text: '纪念册', action: 'jiniance' },
  招牌: { x: 0.81, y: 0.28, width: 0.2, height: 0.3, text: '招牌', action: 'zhaopai' },
  开始烹饪: { x: 0.6, y: 0.5, width: 0.15, height: 0.1, text: '开始烹饪', action: 'kaizhu' },
  完成: { x: 0.6, y: 0.7, width: 0.15, height: 0.1, text: '完成', action: 'ok' },
  菜板: { x: 0.02, y: 0.5, width: 0.38, height: 0.2, text: '菜板', action: 'caiban' },
  开始营业: { x: 0.5, y: 0.85, width: 0.3, height: 0.1, text: '开始营业', action: 'yinye', enabled: false },
  升级: { x: 0.7, y: 0.02, width: 0.2, height: 0.1, text: '升级', action: 'shengji' }
};

// 初始化按钮系统
function initUI() {
  // 监听切菜得分更新事件
  事件总线.on('切菜得分更新', (得分) => {
    console.log(`收到切菜得分更新事件: ${得分}`);
    // 启用开煮按钮
    btnConfig['开始烹饪'].enabled = true;
    btnConfig['开始烹饪'].visible = true;
    globalThis.需要重新渲染 = true;
    console.log('开煮按钮状态已更新为: 启用');
  });
}

// 获取按钮配置
function getBtnConfig(btnName) {
  return btnConfig[btnName];
}

// 处理OK按钮点击
function handleOKButtonClick() {
  console.log('点击OK按钮，执行handleOKButtonClick');
  // 引入OK按钮逻辑
  const okButtonLogic = require('../../subpackages/sub-ok/okluoj.js');
  console.log('OK按钮逻辑模块已加载');
  okButtonLogic.handleOKButtonClick();
  console.log('已调用okButtonLogic.handleOKButtonClick()');

  // 重置OK按钮状态
  btnConfig['完成'].enabled = false;
  btnConfig['完成'].visible = false;
  console.log('OK按钮状态已重置: 禁用且隐藏');
}

// 更新开煮按钮状态的全局函数
globalThis.updateCookButton = function(enabled) {
  btnConfig['开始烹饪'].enabled = enabled;
  btnConfig['开始烹饪'].visible = enabled;
  globalThis.需要重新渲染 = true;
  console.log('开煮按钮状态已更新为:', enabled ? '启用' : '禁用');
}

// 绘制按钮
function drawButtons(ctx, canvas) {
  // 检查是否为首登流程
  const 是首登流程 = 首登逻辑.检查首次登录();
  // 确保切菜数据模块已加载
  let 当前切菜数据;
  try {
    当前切菜数据 = ensureCuttingDataLoaded().获取切菜数据();
  } catch (err) {
    console.error('获取切菜数据失败:', err);
    当前切菜数据 = { 得分: 0 }; // 提供默认值避免渲染错误
  }
  btnConfig['完成'].visible = !是首登流程 || (是首登流程 && 当前切菜数据.得分 > 0);

  // 加载精灵图用于OK按钮显示
  const spriteImg = 图片加载器.获取图片('dishes_spritesheet');
  if (!spriteImg) {
    // 尝试加载图片，如果图片已经在加载中，加载单张图片函数会内部处理
    图片加载器.加载单张图片('dishes_spritesheet', dishSpriteConfig.spriteSheet)
      .catch(err => console.error('加载菜品精灵图失败:', err));
  }
  Object.keys(btnConfig).forEach(btnName => {
    const btn = btnConfig[btnName];
    if (btn.enabled === false || btn.visible === false) return;

    const x = canvas.width * btn.x;
    const y = canvas.height * btn.y;
    const w = canvas.width * btn.width;
    const h = canvas.height * btn.height;

    // 根据按钮类型设置边框颜色
    if (btn.action === 'shejigame') ctx.strokeStyle = '#4CAF50'; // 绿色边框
    else if (btn.action === 'wacaigame') ctx.strokeStyle = '#FF9800'; // 橙色边框
    else if (btn.action === 'diaohaiyang') ctx.strokeStyle = '#9E9E9E'; // 灰色边框（未解锁）
    else if (btn.action === 'yinye') ctx.strokeStyle = appState.getIsBusinessOpen() ? '#ff4d4f' : '#52c41a';
    else if (btn.action === 'kaizhu') ctx.strokeStyle = '#1890ff'; // 开煮按钮固定蓝色边框
    else if (btn.action === 'ok') ctx.strokeStyle = '#1890ff'; // OK按钮固定蓝色边框
    else ctx.strokeStyle = '#1890ff'; // 默认蓝色边框

    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    // OK按钮特殊绘制逻辑
    if (btn.action === 'ok') {
      // 保存OK按钮区域
      globalThis.okButtonArea = { x, y, w, h };

      // 确保OK按钮可见（开煮游戏结束后）
      if (globalThis.开煮游戏已结束) {
        btn.visible = true;
      }

      // 检查是否需要显示菜品图片或圆框
      if (globalThis.当前显示的菜品 && !globalThis.当前显示的是垃圾图片) {
        // 保存当前边框颜色（按钮边框颜色）
        const originalStrokeStyle = ctx.strokeStyle;
        
        // 根据匹配类型设置圆框颜色
        if (globalThis.当前显示的匹配类型 === 'direct') {
          ctx.fillStyle = 'rgba(255, 0, 0, 0.3)'; // 红色半透明
          ctx.strokeStyle = '#ff0000'; // 红色边框
        } else {
          ctx.fillStyle = 'rgba(255, 165, 0, 0.3)'; // 黄色半透明
          ctx.strokeStyle = '#ffa500'; // 黄色边框
        }
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x + w/2, y + h/2, Math.min(w, h)/2 - 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 恢复原始边框颜色（确保按钮边框保持蓝色）
        ctx.strokeStyle = originalStrokeStyle;
        
        // 确保精灵图已加载
        const spriteImg = 图片加载器.获取图片('dishes_spritesheet');
        if (spriteImg) {
          // 获取菜品在精灵图中的位置
          const dishConfig = dishSpriteConfig.getDishConfig(globalThis.当前显示的菜品);
          // 添加调试信息
            //console.log('当前显示的菜品类型:', typeof globalThis.当前显示的菜品);
            //console.log('当前显示的菜品值:', globalThis.当前显示的菜品);
            
            if (typeof globalThis.当前显示的菜品 === 'object') {
              // 如果是对象，尝试使用名称属性
              const dishName = globalThis.当前显示的菜品.名称 || globalThis.当前显示的菜品.name;
              //console.log('尝试使用菜品名称:', dishName);
              const dishConfig = dishSpriteConfig.getDishConfig(dishName);
              
              if (dishConfig) {
                const imgSize = Math.min(w, h) - 20; // 图片大小，留出边框空间
                ctx.drawImage(
                  spriteImg,
                  dishConfig.x, dishConfig.y,
                  dishConfig.width, dishConfig.height,
                  x + (w - imgSize)/2,
                  y + (h - imgSize)/2,
                  imgSize, imgSize
                );
              } else {
                console.error('未找到菜品配置:', dishName);
              }
            } else {
              // 如果是字符串，直接使用
              const dishConfig = dishSpriteConfig.getDishConfig(globalThis.当前显示的菜品);
              
              if (dishConfig) {
                const imgSize = Math.min(w, h) - 20; // 图片大小，留出边框空间
                ctx.drawImage(
                  spriteImg,
                  dishConfig.x, dishConfig.y,
                  dishConfig.width, dishConfig.height,
                  x + (w - imgSize)/2,
                  y + (h - imgSize)/2,
                  imgSize, imgSize
                );
              } else {
                console.error('未找到菜品配置:', globalThis.当前显示的菜品);
              }
            }
        } else {
          // 如果图片未加载，尝试重新加载
          图片加载器.加载单张图片('dishes_spritesheet', dishSpriteConfig.spriteSheet)
            .then(() => {
              globalThis.需要重新渲染 = true;
              console.log('重新加载菜品精灵图成功');
            })
            .catch(err => console.error('重新加载菜品精灵图失败:', err));
        }
      } else if (globalThis.当前显示的是垃圾图片) {
        // 显示垃圾图片圆框
        ctx.fillStyle = 'rgba(0, 255, 0, 0.3)'; // 绿色半透明
        ctx.strokeStyle = '#00ff00'; // 绿色边框
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x + w/2, y + h/2, Math.min(w, h)/2 - 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 确保精灵图已加载
        const spriteImg = 图片加载器.获取图片('dishes_spritesheet');
        if (spriteImg) {
          // 获取垃圾图片在精灵图中的位置
          const trashConfig = dishSpriteConfig.getDishConfig('垃圾');
          if (trashConfig) {
            const imgSize = Math.min(w, h) - 20; // 图片大小，留出边框空间
            ctx.drawImage(
              spriteImg,
              trashConfig.x, trashConfig.y,
              trashConfig.width, trashConfig.height,
              x + (w - imgSize)/2,
              y + (h - imgSize)/2,
              imgSize, imgSize
            );
          } else {
            console.error('未找到垃圾图片配置');
          }
        } else {
          // 如果图片未加载，尝试重新加载
          图片加载器.加载单张图片('dishes_spritesheet', dishSpriteConfig.spriteSheet)
            .then(() => {
              globalThis.需要重新渲染 = true;
              console.log('重新加载菜品精灵图成功');
            })
            .catch(err => console.error('重新加载菜品精灵图失败:', err));
        }
      } else {
        // 绘制按钮文本
        ctx.fillStyle = '#000';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(btn.text, x + w/2, y + h/2);
      }
    } else {
      // 设置文字颜色
      if (btn.action === 'yinye') ctx.fillStyle = appState.getIsBusinessOpen() ? '#ff4d4f' : '#52c41a';
      else ctx.fillStyle = '#333'; // 默认文字颜色

      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // 显示正确的按钮文本（开始营业/停止营业）
      const displayText = btn.action === 'yinye' && appState.getIsBusinessOpen() 
        ? '停止营业' 
        : btn.text;

      ctx.fillText(displayText, x + w/2, y + h/2);
    }
  });

  // 幸福指数绘制已移至gameysxr.js统一处理
}

// 判断是否点击了开始烹饪按钮
function isKaizhuButtonClicked(x, y, canvas) {
  const btn = btnConfig['开始烹饪'];
  
  const btnX = canvas.width * btn.x;
  const btnY = canvas.height * btn.y;
  const btnW = canvas.width * btn.width;
  const btnH = canvas.height * btn.height;
  
  return x >= btnX && x <= btnX + btnW && y >= btnY && y <= btnY + btnH;
}

// 判断是否点击了营业按钮
function isYinyeButtonClicked(x, y, canvas) {
  const btn = btnConfig['开始营业'];
  if (btn.enabled === false) return false;
  
  const btnX = canvas.width * btn.x;
  const btnY = canvas.height * btn.y;
  const btnW = canvas.width * btn.width;
  const btnH = canvas.height * btn.height;
  
  return x >= btnX && x <= btnX + btnW && y >= btnY && y <= btnY + btnH;
}

// 触摸处理函数已移至文件下方，整合了更多功能

// 按钮点击逻辑

// 按钮点击逻辑
function handleButtonClick(action) {
  switch (action) {
    case 'daoju': wx.showToast({ title: '道具系统' }); break;
    case 'cailiaoku': 
    globalThis.显示材料库 = true;
    globalThis.需要重新渲染 = true;
    break; 
    case 'shejigame': {
       // 从全局获取画布和主游戏逻辑
       const canvas = globalThis.gameCanvas;
       const ctx = globalThis.gameCtx;
       const 主游戏 = require('./gameluoj.js');
       
       // 暂停主游戏循环
       主游戏.暂停主循环();
       
       // 启动射击游戏 - 使用分包加载
       wx.loadSubpackage({
         name: 'sub-shejigame', // 对应game.json中的分包名称
         success: (res) => {
           console.log('射击游戏分包加载成功');
           // 分包加载成功后，引用分包入口模块
           // 从code/game/目录向上两级到根目录，再进入分包目录
           const 射击游戏 = require('../../subpackages/sub-shejigame/game.js');
           // 调用分包的初始化方法
           射击游戏.init(canvas, ctx, () => {
             // 游戏结束后恢复主游戏
             主游戏.恢复主循环();
           });
         },
         fail: (err) => {
           console.error('射击游戏分包加载失败：', err);
         }
       });
       break;
    }
    case 'wacaigame': {
       // 从全局获取画布和主游戏逻辑
       const canvas = globalThis.gameCanvas;
       const ctx = globalThis.gameCtx;
       const 主游戏 = require('./gameluoj.js');
       
       // 暂停主游戏循环
       主游戏.暂停主循环();
       
       // 启动挖菜游戏 - 使用分包加载
       wx.loadSubpackage({
         name: 'sub-wacai', // 对应game.json中的分包名称
         success: (res) => {
           console.log('挖菜游戏分包加载成功');
           // 分包加载成功后，引用分包模块
           try {
             const 挖菜游戏 = require('../../subpackages/sub-wacai/wacailuoj.js');
             // 调用分包的初始化方法
             // 注意：根据wacailuoj.js的定义，对外暴露的函数是初始化挖菜游戏，参数顺序是(ctx, canvas)
             挖菜游戏.初始化挖菜游戏(ctx, canvas);
             
             // 监听子游戏状态变化，当子游戏结束时恢复主游戏
             // 从wacailuoj.js的代码中我们知道，它使用appState.setIsSubGameActive(false)来表示子游戏结束
             const checkSubGameState = () => {
               if (!appState.getIsSubGameActive()) {
                 主游戏.恢复主循环();
                 clearInterval(intervalId);
               }
             };
             const intervalId = setInterval(checkSubGameState, 5000);
           } catch (error) {
             console.error('加载挖菜游戏模块失败:', error);
             wx.showToast({ title: '游戏加载失败', icon: 'error' });
             主游戏.恢复主循环();
           }
         },
         fail: (err) => {
           console.error('挖菜游戏分包加载失败：', err);
           wx.showToast({ title: '分包加载失败', icon: 'error' });
           主游戏.恢复主循环();
         }
       });
       break;
    }
    case 'diaohaiyang': 
      wx.showToast({ title: '升级到商超铺解锁', icon: 'none' });
      break;
    // 原有按钮逻辑
    case 'daocai': {
       // 从全局获取画布和主游戏逻辑
       const canvas = globalThis.gameCanvas;
       const ctx = globalThis.gameCtx;
       const 主游戏 = require('./gameluoj.js');
       const 切菜游戏 = require('../../subpackages/sub-cook/daoluoj.js');
       
       // 暂停主游戏循环
       主游戏.暂停主循环();
       
       // 直接启动切菜游戏，不检查待制菜品
       切菜游戏.初始化(canvas, ctx, () => {
         // 游戏结束后恢复主游戏
         主游戏.恢复主循环();
       });
       break;
    }
    case 'cpmj': 
      globalThis.显示菜谱 = !globalThis.显示菜谱;
      globalThis.菜谱需要更新 = true;
      if (globalThis.显示菜谱) cpmj逻辑.初始化菜谱浮窗();
      break;
    case 'jiniance': wx.showToast({ title: '纪念册' }); break;
    case 'zhaopai': 
      wx.showModal({
        title: '起店名',
        content: '输入您的店名（最多6字）',
        editable: true,
        success(res) {
          if (res.confirm) {
            let shopName = res.content.trim().substring(0, 6);
            数据交互.写入本地存储('店铺名称', shopName || '走鬼档');
            wx.showToast({ title: `店名设置为：${shopName}` });
          }
        }
      });
      break;
    case 'kaizhu': {
       console.log('点击开煮按钮，开始处理...');
       // 从全局获取画布和主游戏逻辑
       const canvas = globalThis.gameCanvas;
       const ctx = globalThis.gameCtx;
       const 主游戏 = require('./gameluoj.js');
       
       // 暂停主游戏循环
       主游戏.暂停主循环();
       
       // 初始化烹饪游戏
       const 开煮游戏 = require('../../subpackages/sub-cook/kaizluoj.js');
       开煮游戏.初始化(canvas, ctx, () => {
         // 游戏结束后恢复主游戏
         globalThis.显示烹饪游戏 = false;
         主游戏.恢复主循环();
       });
       
       break;
    }
    case 'ok': {
      // OK按钮逻辑已移至ok目录
      const okButtonLogic = require('../../subpackages/sub-ok/okluoj.js');
      console.log('点击OK按钮，执行handleOKButtonClick');
      okButtonLogic.handleOKButtonClick();
      break;
    }
    case 'caiban': wx.showToast({ title: '使用菜板' }); break;
    case 'yinye': 
      const newState = !appState.getIsBusinessOpen();
      appState.setIsBusinessOpen(newState);
      wx.showToast({ title: newState ? '开始营业！' : '暂停营业！' });
      
      if (newState) {
        // 调用OK按钮逻辑中的handleBusinessOpen函数计算幸福指数
        const okButtonLogic = require('../../subpackages/sub-ok/okluoj.js');
        okButtonLogic.handleBusinessOpen();
        
        营业逻辑.启动营业流程();
        待制逻辑.客人随机点单();
      } else {
        暂停逻辑.暂停营业处理();
      }
      break;
    case 'shengji': 升级逻辑.点击升级按钮(); break;
    default: console.warn(`未处理的按钮：${action}`);
  }
}

// 触摸检测
function handleTouch(x, y, canvas) {
  // 检查是否有子游戏在激活状态
  if (appState.getIsSubGameActive()) {
    return; // 子游戏激活时，不处理主页面按钮
  }
  
  // 优先检查是否点击了菜板上的食材
  const 菜板处理模块 = require('../../subpackages/sub-caiban/caibanluoj.js');
  const 点击了菜板食材 = 菜板处理模块.处理菜板点击(x, y, canvas);
  
  if (点击了菜板食材) {
    return; // 如果点击了菜板上的食材，则不再处理按钮点击
  }
  
  const clickedBtn = Object.values(btnConfig).find(btn => {
    if (btn.enabled === false) return false;
    const btnX = canvas.width * btn.x;
    const btnY = canvas.height * btn.y;
    const btnW = canvas.width * btn.width;
    const btnH = canvas.height * btn.height;
    return x >= btnX && x <= btnX + btnW && y >= btnY && y <= btnY + btnH;
  });
  
  if (clickedBtn) {
    // 特殊处理营业按钮
    if (clickedBtn.action === 'yinye') {
      // 检查幸福指数是否生成
      const 幸福指数 = 数据交互.读取本地存储('幸福指数') || 0;
      if (幸福指数 <= 0) {
        console.log('未生成幸福指数，无法营业');
        wx.showToast({
          title: '先吃饱，再开工.',
          icon: 'none',
          duration: 2000
        });
        return;
      }
    }
    handleButtonClick(clickedBtn.action);
  }
}

// 更新营业按钮状态
function updateYinyeButtonState() {
  // 同步幸福指数到全局变量
  const okButtonLogic = require('../../subpackages/sub-ok/okluoj.js');
  okButtonLogic.同步幸福指数();
  
  const 幸福指数 = 数据交互.读取本地存储('幸福指数') || 0;
  const 首登完成 = 数据交互.读取本地存储('isFirstLoginDone') === true; // 明确检查是否为true
  
  // 只有当幸福指数大于0且首登完成时，启用营业按钮
  if (幸福指数 > 0 && 首登完成) {
    btnConfig['开始营业'].enabled = true;
    console.log('幸福指数已生成，营业按钮已启用');
  } else {
    btnConfig['开始营业'].enabled = false;
    console.log('幸福指数未生成或首登未完成，营业按钮已禁用');
  }
  
  globalThis.需要重新渲染 = true;
}

// 重命名原函数，保持兼容性
function enableYinyeButton() {
  updateYinyeButtonState();
}

// 监听幸福指数变化
数据交互.on('幸福指数更新', updateYinyeButtonState);

// 设置营业状态
function setBusinessOpen(isOpen) {
  appState.setIsBusinessOpen(isOpen);
}

// 已在分包加载回调中定义ensureCpmjLoaded函数，此处不再重复定义
// function ensureCpmjLoaded() {
//   if (!cpmj逻辑) {
//     throw new Error('cpmj逻辑模块尚未加载完成，请等待分包加载成功后再使用');
//   }
//   return cpmj逻辑;
// }

// 确保切菜数据已加载的辅助函数
function ensureCuttingDataLoaded() {
  if (!切菜数据) {
    throw new Error('切菜数据模块尚未加载完成，请等待分包加载成功后再使用');
  }
  return 切菜数据;
}


// 导出cpmj逻辑加载状态的Promise
function waitForCpmjLoaded() {
  return new Promise((resolve, reject) => {
    if (cpmj逻辑) {
      resolve(cpmj逻辑);
      return;
    }

    // 设置轮询检查
    const interval = setInterval(() => {
      if (cpmj逻辑) {
        clearInterval(interval);
        resolve(cpmj逻辑);
      }
    }, 500);

    // 设置超时
    setTimeout(() => {
      clearInterval(interval);
      reject(new Error('cpmj逻辑加载超时'));
    }, 10000);
  });
}

module.exports = {
  initUI: initUI,
  drawButtons: drawButtons,
  handleTouch: handleTouch,
  handleButtonClick: handleButtonClick,
  isKaizhuButtonClicked: isKaizhuButtonClicked,
  isBusinessOpen: () => appState.getIsBusinessOpen(),
  enableYinyeButton: enableYinyeButton,
  setBusinessOpen: setBusinessOpen,
  isYinyeButtonClicked: () => false, 
  btnConfig: btnConfig,
  ensureCpmjLoaded: ensureCpmjLoaded,
  getCpmjLogic: function() { return cpmj逻辑; },
  ensureCuttingDataLoaded: ensureCuttingDataLoaded,
  ensureCuttingLogicLoaded: ensureCuttingLogicLoaded,
  waitForCpmjLoaded: waitForCpmjLoaded
}
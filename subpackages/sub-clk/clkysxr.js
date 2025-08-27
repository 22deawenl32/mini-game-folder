// 材料库样式渲染文件（使用背景图和精灵图）
// 材料库渲染逻辑 - 修复版
// 统一使用CommonJS导入方式
const spriteConfig = require('./spriteConfig.js');
const 材料坐标配置 = spriteConfig.materials; // 直接使用全局配置
const 材料库数据 = require('./clkdata.js');
// 引入全局事件总线
// 修复路径：从subpackages目录到code/common目录只需两级
const 事件总线 = require('../../code/common/eventBus.js');

// 使用配置中的图片路径
const 精灵图路径 = spriteConfig.spriteSheet;
const 背景图路径 = spriteConfig.clkBg;

// 图片资源管理
let 精灵图 = null;
let 材料库背景图 = null;
let 材料点击区域 = [];
let 精灵图加载中 = false;
let 背景图加载中 = false;

// 初始化图片（使用微信API加载）
function 初始化图片() {
    // 监听精灵图请求事件
    事件总线.on('请求精灵图', () => {
        if (精灵图) {
            事件总线.emit('精灵图加载完成', 精灵图);
        } else if (!精灵图加载中) {
            加载精灵图();
        }
    });

    // 初始加载精灵图
    加载精灵图();
    // 初始加载背景图
    加载背景图();
}

// 使用wx.createImage加载精灵图
function 加载精灵图() {
    精灵图加载中 = true;
    精灵图 = wx.createImage();
    精灵图.src = 精灵图路径;
    精灵图.onload = () => {
        console.log('精灵图加载成功');
        globalThis.需要重新渲染 = true;
        // 通知所有订阅者精灵图已加载完成
        事件总线.emit('精灵图加载完成', 精灵图);
        精灵图加载中 = false;
    };
    精灵图.onerror = () => {
        console.error('精灵图加载失败，检查路径是否正确:', 精灵图路径);
        console.error('实际文件位置应为:', 'C:/Users/ZhuanZ(无密码)/WeChatProjects/minigame-4/' + 精灵图路径);
        // 通知所有订阅者精灵图加载失败
        事件总线.emit('精灵图加载失败', '精灵图加载失败: ' + 精灵图路径);
        精灵图加载中 = false;
    };
}

// 使用wx.createImage加载背景图
function 加载背景图() {
    背景图加载中 = true;
    材料库背景图 = wx.createImage();
    材料库背景图.src = 背景图路径;
    材料库背景图.onload = () => {
        console.log('背景图加载成功');
        globalThis.需要重新渲染 = true;
        背景图加载中 = false;
    };
    材料库背景图.onerror = () => {
        console.error('背景图加载失败，检查路径是否正确:', 背景图路径);
        console.error('实际文件位置应为:', 'C:/Users/ZhuanZ(无密码)/WeChatProjects/minigame-4/' + 背景图路径);
        背景图加载中 = false;
    };
}

// 绘制材料库弹窗
function 绘制材料库弹窗(ctx, canvas) {
    // 确保图片初始化
    if (!精灵图 || !材料库背景图) {
        初始化图片();
        return;
    }

    // 添加关闭按钮点击区域
    材料点击区域 = [];
    const 关闭按钮区域 = {
        类型: '关闭按钮',
        x: canvas.width - 40,
        y: 100,
        width: 30,
        height: 30
    };
    材料点击区域.push(关闭按钮区域);

    // 1. 绘制背景图
    if (材料库背景图.complete) {
        ctx.drawImage(
            材料库背景图,
            0, 0, 材料库背景图.width, 材料库背景图.height,
            0, 0, canvas.width, canvas.height
        );
    } else {
        // 加载中显示默认背景
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#999';
        ctx.font = '16px Arial';
        ctx.fillText('加载中...', canvas.width/2 - 40, canvas.height/2);
    }

    // 绘制关闭按钮
    const 关闭按钮X = canvas.width - 40;
    const 关闭按钮Y = 100;
    const 关闭按钮大小 = 30;

    // 绘制按钮背景
    ctx.beginPath();
    ctx.arc(关闭按钮X + 关闭按钮大小/2, 关闭按钮Y + 关闭按钮大小/2, 关闭按钮大小/2, 0, Math.PI * 2);
    ctx.fillStyle = '#ff4d4f';
    ctx.fill();

    // 绘制'X'符号
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(关闭按钮X + 5, 关闭按钮Y + 5);
    ctx.lineTo(关闭按钮X + 关闭按钮大小 - 5, 关闭按钮Y + 关闭按钮大小 - 5);
    ctx.moveTo(关闭按钮X + 关闭按钮大小 - 5, 关闭按钮Y + 5);
    ctx.lineTo(关闭按钮X + 5, 关闭按钮Y + 关闭按钮大小 - 5);
    ctx.stroke();

    // 2. 绘制材料图标
    const 材料列表 = 材料库数据.获取所有材料();
    // 过滤出数量大于0的材料
    const 有效材料名数组 = Object.keys(材料列表).filter(材料名 => 材料列表[材料名] > 0);
    const 图标大小 = 40;
    const 间距 = 20;
    let 行 = 0, 列 = 0;

    // 保留关闭按钮区域，只添加材料区域
    // 材料点击区域 = [];

    有效材料名数组.forEach((材料名, 索引) => {
        const x = 30 + (图标大小 + 间距) * 列;
        const y = 50 + (图标大小 + 间距) * 行;

        // 记录点击区域
        材料点击区域.push({
            材料名: 材料名,
            x: x,
            y: y,
            width: 图标大小,
            height: 图标大小
        });

        // 绘制精灵图
        const 精灵信息 = 材料坐标配置[材料名];
        if (精灵图.complete && 精灵信息) {
            try {
                ctx.drawImage(
                精灵图,
                精灵信息.x, 精灵信息.y, 精灵信息.w, 精灵信息.h,
                x, y, 图标大小, 图标大小
            );
            } catch (e) {
                console.error(`绘制${材料名}失败:`, e);
                // 绘制替代文本
                ctx.fillStyle = '#f0f0f0';
                ctx.fillRect(x, y, 图标大小, 图标大小);
                ctx.strokeStyle = '#ccc';
                ctx.strokeRect(x, y, 图标大小, 图标大小);
                ctx.fillStyle = '#666';
                ctx.font = '12px Arial';
                ctx.fillText(材料名, x + 5, y + 25);
            }
        } else {
            // 加载中显示文字
            ctx.fillStyle = '#f0f0f0';
            ctx.fillRect(x, y, 图标大小, 图标大小);
            ctx.strokeStyle = '#ccc';
            ctx.strokeRect(x, y, 图标大小, 图标大小);
            ctx.fillStyle = '#666';
            ctx.font = '12px Arial';
            ctx.fillText(材料名, x + 5, y + 25);
        }

        // 3. 绘制数量
        ctx.fillStyle = '#ff4d4f';
        ctx.fillRect(x + 30, y - 5, 20, 20);
        ctx.fillStyle = '#fff';
        ctx.font = '12px Arial';
        ctx.fillText(材料列表[材料名], x + 35, y + 10);

        // 4. 换行逻辑
        列++;
        if ((索引 + 1) % 3 === 0) {
            列 = 0;
            行++;
        }
    });
}

// 处理材料库点击事件
function 处理材料库点击(x, y) {
    for (const 区域 of 材料点击区域) {
        if (区域.类型 === '关闭按钮') {
            if (x >= 区域.x && x <= 区域.x + 区域.width && y >= 区域.y && y <= 区域.y + 区域.height) {
                console.log('点击关闭按钮');
                // 直接隐藏材料库
                隐藏材料库();
                return true;
            }
        } else if (区域.材料名) {
            // 检查是否点击了材料图标
            if (x >= 区域.x && x <= 区域.x + 区域.width && y >= 区域.y && y <= 区域.y + 区域.height) {
                const 材料名 = 区域.材料名;
                const 材料数量 = 材料库数据.获取材料数量(材料名);
                
                if (材料数量 > 0) {
                    console.log(`点击材料: ${材料名}, 当前数量: ${材料数量}`);
                    
                    // 通过事件总线发送材料点击数据
                    事件总线.emit('材料被点击', {
                        材料: 材料名,
                        点击坐标: { x, y },
                        数量: 材料数量
                    });
                    
                    // 减少材料数量
                    材料库数据.减少材料(材料名, 1);
                    // 需要重新渲染
                    globalThis.需要重新渲染 = true;
                    return true;
                } else {
                    console.log(`材料 ${材料名} 数量不足`);
                    // 可以添加提示信息
                    if (typeof globalThis.显示提示 === 'function') {
                        globalThis.显示提示(`材料 ${材料名} 数量不足`);
                    }
                    return false;
                }
            }
        }
    }
    return false;
}

// 隐藏材料库
function 隐藏材料库() {
    globalThis.显示材料库 = false;
    globalThis.需要重新渲染 = true;
    console.log('材料库已关闭');
}

// 导出方法
module.exports = {
    绘制材料库弹窗,
    初始化图片,
    处理材料库点击,
    隐藏材料库,
    get 材料点击区域() {
        return 材料点击区域;
    }
};
    
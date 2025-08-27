// 烹饪游戏渲染模块
// 修复路径：从subpackages/sub-cook到code/game目录需要两级../
const 数据交互 = require('../../code/game/gamedata.js');

// 绘制扇形刻度
function 绘制扇形刻度(ctx, 烹饪数据) {
  const { 扇形中心X, 扇形中心Y, 扇形半径 } = 烹饪数据;

  // 移除扇形背景，直接绘制在主界面
  // 仅保留扇形边框
  ctx.beginPath();
  ctx.arc(扇形中心X, 扇形中心Y, 扇形半径, Math.PI/2, 3*Math.PI/2);
  ctx.lineTo(扇形中心X, 扇形中心Y);
  ctx.closePath();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 绘制刻度线
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#333';

  // 绘制主要刻度（每30度）
  for (let angle = -90; angle <= 90; angle += 30) {
    const rad = angle * Math.PI / 180;
    const startX = 扇形中心X + Math.cos(rad) * 扇形半径;
    const startY = 扇形中心Y - Math.sin(rad) * 扇形半径;
    const endX = 扇形中心X + Math.cos(rad) * (扇形半径 * 0.9);
    const endY = 扇形中心Y - Math.sin(rad) * (扇形半径 * 0.9);

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // 绘制刻度值
    if (angle === 0) {
      ctx.fillStyle = '#FF0000'; // 中间刻度红色
    } else {
      ctx.fillStyle = '#333';
    }
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textX = 扇形中心X + Math.cos(rad) * (扇形半径 * 0.8);
    const textY = 扇形中心Y - Math.sin(rad) * (扇形半径 * 0.8);
    ctx.fillText(Math.abs(angle), textX, textY);
  }

  // 绘制次要刻度（每10度）
  ctx.lineWidth = 1;
  for (let angle = -90; angle <= 90; angle += 10) {
    if (angle % 30 === 0) continue; // 跳过主要刻度

    const rad = angle * Math.PI / 180;
    const startX = 扇形中心X + Math.cos(rad) * 扇形半径;
    const startY = 扇形中心Y - Math.sin(rad) * 扇形半径;
    const endX = 扇形中心X + Math.cos(rad) * (扇形半径 * 0.95);
    const endY = 扇形中心Y - Math.sin(rad) * (扇形半径 * 0.95);

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
  }
}

// 绘制红色指针
function 绘制红色指针(ctx, 烹饪数据) {
  const { 扇形中心X, 扇形中心Y, 指针角度 } = 烹饪数据;
  const rad = 指针角度 * Math.PI / 180;

  // 指针长度
  const 指针长度 = 烹饪数据.扇形半径 * 0.8;

  // 指针终点
  const endX = 扇形中心X + Math.cos(rad) * 指针长度;
  const endY = 扇形中心Y - Math.sin(rad) * 指针长度;

  // 绘制指针
  ctx.beginPath();
  ctx.moveTo(扇形中心X, 扇形中心Y);
  ctx.lineTo(endX, endY);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#FF0000';
  ctx.stroke();

  // 绘制指针尖端
  ctx.beginPath();
  ctx.arc(endX, endY, 6, 0, 2 * Math.PI);
  ctx.fillStyle = '#FF0000';
  ctx.fill();
}

// 绘制阶段标签
function 绘制阶段标签(ctx, 烹饪数据) {
  const { 扇形中心X, 扇形中心Y, 扇形半径, 当前阶段, 阶段得分 } = 烹饪数据;

  // 标签位置（半圆分布）
  const 标签位置 = [
    { angle: -60, index: 0, name: '小火' },
    { angle: 0, index: 1, name: '中火' },
    { angle: 60, index: 2, name: '大火' }
  ];

  标签位置.forEach(pos => {
    const rad = pos.angle * Math.PI / 180;
    const x = 扇形中心X + Math.cos(rad) * (扇形半径 * 1.2);
    const y = 扇形中心Y - Math.sin(rad) * (扇形半径 * 1.2);

    // 移除背景，直接绘制文本
    // 绘制标签文本
    if (pos.index < 当前阶段) {
      // 已完成阶段显示得分
      ctx.fillStyle = '#FF0000';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${阶段得分[pos.index]}`, x, y);
    } else {
      // 当前和未开始阶段显示阶段名称
      ctx.fillStyle = '#333';
      ctx.font = '14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pos.name, x, y);
    }
  });
}

// 绘制底部按钮 - 适配弹窗缩放
function 绘制底部按钮(ctx, 烹饪数据, canvas) {
  const { 按钮文本 } = 烹饪数据;
  // 基于画布中心的相对位置，更容易适配缩放
  const btnX = canvas.width * 0.65;
  const btnY = canvas.height * 0.6;
  const btnW = canvas.width * 0.2;
  const btnH = canvas.height * 0.08;

  // 绘制按钮背景
  ctx.fillStyle = '#FF0000';
  ctx.fillRect(btnX, btnY, btnW, btnH);

  // 绘制按钮边框
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.strokeRect(btnX, btnY, btnW, btnH);

  // 绘制按钮文本
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 16px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(按钮文本, btnX + btnW/2, btnY + btnH/2);
}

// 绘制游戏结果 - 适配弹窗缩放
function 绘制游戏结果(ctx, 烹饪数据, canvas) {
  if (烹饪数据.游戏状态 !== 'finished') return;

  const { 总得分, 幸福指数 } = 烹饪数据;
  // 基于画布中心的相对位置
  const panelX = canvas.width * 0.5;
  const panelY = canvas.height * 0.4;
  const panelW = canvas.width * 0.6;
  const panelH = canvas.height * 0.4;

  // 绘制边框，移除背景
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(panelX - panelW/2, panelY - panelH/2, panelW, panelH);

  // 绘制标题
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 20px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('烹饪完成！', panelX, panelY - panelH/4);

  // 绘制得分
  ctx.font = '16px Arial';
  ctx.fillText(`切菜得分: ${数据交互.读取本地存储('切菜得分') || 0}`, panelX, panelY - 20);
  ctx.fillText(`火候得分: ${Math.round(烹饪数据.阶段得分.reduce((a, b) => a + b, 0) / 3)}`, panelX, panelY + 10);
  ctx.fillText(`总得分: ${总得分}`, panelX, panelY + 40);

  // 幸福指数现在在主界面显示，此处不再绘制
  // ctx.fillText(`今日幸福指数: ${幸福指数}%`, panelX, panelY + 70);

  // 绘制确认按钮（位置调整为更容易点击）
  const btnX = panelX;
  const btnY = panelY + panelH/1.5;
  const btnW = panelW * 0.5;
  const btnH = panelH * 0.2;

  ctx.fillStyle = '#FF0000';
  ctx.fillRect(btnX - btnW/2, btnY - btnH/2, btnW, btnH);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 16px Arial';
  ctx.fillText('确认', btnX, btnY);
}

// 绘制烹饪游戏（透明背景）
function 绘制烹饪游戏(ctx, 烹饪数据, canvas) {
  // 不需要绘制背景，保持透明

  // 绘制扇形刻度
  绘制扇形刻度(ctx, 烹饪数据);

  // 绘制红色指针
  绘制红色指针(ctx, 烹饪数据);

  // 绘制阶段标签
  绘制阶段标签(ctx, 烹饪数据);

  // 绘制底部按钮
  if (烹饪数据.游戏状态 === 'playing') {
    绘制底部按钮(ctx, 烹饪数据, canvas);
  }

  // 绘制游戏结果
  绘制游戏结果(ctx, 烹饪数据, canvas);
}

// 检测按钮点击
function 检测按钮点击(x, y, 烹饪数据, canvas) {
  if (烹饪数据.游戏状态 !== 'playing') return false;

  const btnX = canvas.width * 0.65;
  const btnY = canvas.height * 0.6;
  const btnW = canvas.width * 0.2;
  const btnH = canvas.height * 0.08;

  return x >= btnX && x <= btnX + btnW && y >= btnY && y <= btnY + btnH;
}

// 检测结果面板确认按钮点击
function 检测确认按钮点击(x, y, canvas) {
  const panelX = canvas.width * 0.5;
  const panelY = canvas.height * 0.55;
  const panelW = canvas.width * 0.6;
  const panelH = canvas.height * 0.4;
  const btnW = panelW * 0.5;
  const btnH = panelH * 0.2;
  const btnX = panelX;
  const btnY = panelY + panelH/3;

  return x >= btnX - btnW/2 && x <= btnX + btnW/2 && y >= btnY - btnH/2 && y <= btnY + btnH/2;
}

module.exports = {
  绘制烹饪游戏,
  检测按钮点击,
  检测确认按钮点击
};
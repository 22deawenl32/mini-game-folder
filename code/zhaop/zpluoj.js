// code/zhaop/zpluoj.js
const 数据交互 = require('../game/gamedata.js');
const 按钮系统 = require('../game/gameann.js');

// 拆分文字换行（每2个字一行）
function splitTextForLineBreak(text) {
  let result = [];
  for (let i = 0; i < text.length; i += 2) {
    result.push(text.substr(i, 2));
  }
  return result;
}

// 绘制玩家店名（直接使用静态配置）
function drawShopName(ctx, canvas) {
  const shopName = 数据交互.读取本地存储('店铺名称') || '走鬼档';
  // 使用正确的中文键名访问招牌配置
  const zhaopaiCfg = 按钮系统.btnConfig.招牌;


  // 检查配置是否存在


  // 计算招牌坐标
  const boardX = canvas.width * zhaopaiCfg.x;     
  const boardY = canvas.height * zhaopaiCfg.y;    
  const boardW = canvas.width * zhaopaiCfg.width;  
  const boardH = canvas.height * zhaopaiCfg.height; 

  // 拆分店名换行
  let splitShopName = splitTextForLineBreak(shopName);
  const lineHeight = 40; 
  const totalTextHeight = splitShopName.length * lineHeight; 

  // 计算文字起始位置（居中显示）
  const startY = boardY + (boardH - totalTextHeight) / 2; 
  const startX = boardX + boardW / 2 + 10; 

  // 绘制样式
  ctx.save(); 
  ctx.font = 'bold 30px sans-serif'; 
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top'; 

  // 文字阴影
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;
  ctx.shadowBlur = 5;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';

  // 文字渐变颜色
  const gradient = ctx.createLinearGradient(
    boardX, boardY, 
    boardX + boardW, boardY + boardH
  );
  gradient.addColorStop(0, '#FFD700'); 
  gradient.addColorStop(1, '#FFA500'); 
  ctx.fillStyle = gradient;

  // 文字描边
  ctx.strokeStyle = '#FFD700';
  ctx.lineWidth = 2;

  // 逐行绘制文字
  splitShopName.forEach((line, index) => {
    const yPos = startY + index * lineHeight; 
    ctx.strokeText(line, startX, yPos); 
    ctx.fillText(line, startX, yPos);   
  });

  ctx.restore(); 
}

module.exports = {
  drawShopName
};
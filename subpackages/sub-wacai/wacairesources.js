// 资源加载模块
const 资源加载 = {
  背景图对象: null,
  精灵图对象: null,  // 食材精灵图
  钩子图对象: null,
  材料袋图对象: null,
  
  // 加载所有资源
  加载所有资源: function(回调) {
    let 已加载数量 = 0;
    const 总资源数量 = 4;
    
    // 资源加载完成回调
    const 资源加载完成 = () => {
      已加载数量++;
      if (已加载数量 >= 总资源数量) {
        console.log('所有资源加载完成');
        回调 && 回调();
      }
    };
    
    // 加载背景图
    this.背景图对象 = wx.createImage();
    this.背景图对象.src = 'subpackages/sub-wacai/images/wacaibg.png';
    this.背景图对象.onload = () => {
      console.log('背景图加载成功: ' + this.背景图对象.src);
      资源加载完成();
    };
    this.背景图对象.onerror = () => {
      console.error('背景图加载失败: ' + this.背景图对象.src);
      资源加载完成(); // 即使失败也继续
    };
    
    // 加载精灵图（食材）
    this.精灵图对象 = wx.createImage();
    this.精灵图对象.src = 'images/rou.png';
    this.精灵图对象.onload = () => {
      console.log('精灵图加载成功: ' + this.精灵图对象.src);
      资源加载完成();
    };
    this.精灵图对象.onerror = () => {
      console.error('精灵图加载失败: ' + this.精灵图对象.src);
      资源加载完成();
    };
    
    // 加载钩子图
    this.钩子图对象 = wx.createImage();
    this.钩子图对象.src = 'subpackages/sub-wacai/images/gou.png'; // 钩子图
    this.钩子图对象.onload = () => {
      console.log('钩子图加载成功: ' + this.钩子图对象.src);
      资源加载完成();
    };
    this.钩子图对象.onerror = () => {
      console.error('钩子图加载失败: ' + this.钩子图对象.src);
      资源加载完成();
    };
    
    // 加载材料袋图
    this.材料袋图对象 = wx.createImage();
    this.材料袋图对象.src = 'images/cailiaodai.png';
    this.材料袋图对象.onload = () => {
      console.log('材料袋图加载成功: ' + this.材料袋图对象.src);
      资源加载完成();
    };
    this.材料袋图对象.onerror = () => {
      console.error('材料袋图加载失败: ' + this.材料袋图对象.src);
      资源加载完成();
    };
  }
};

module.exports = 资源加载;
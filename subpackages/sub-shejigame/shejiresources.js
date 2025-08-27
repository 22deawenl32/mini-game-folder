const 资源加载 = {
  背景图对象: null,
  厨师图对象: null,
  精灵图对象: null,
  子弹图对象: null,
  材料袋图对象: null,

  // 加载所有资源（分包内用相对路径，主包用绝对路径）
  加载所有资源: function(回调) {
    let 已加载数量 = 0;
    const 总资源数量 = 5;

    // 资源加载完成统一回调
    const 资源加载完成 = () => {
      已加载数量++;
      if (已加载数量 >= 总资源数量) {
        console.log('所有资源加载完成');
        回调 && 回调();
      }
    };

    // 1. 加载分包私有图片（背景图、厨师图、精灵图、子弹图）
    // 路径：./images/xxx.png → 相对分包根目录（subpackages/sub-shejigame/）
    // ✅ 小程序框架会自动解析为分包内的 images 目录

    // 背景图
    this.背景图对象 = wx.createImage();
    this.背景图对象.src = 'subpackages/sub-shejigame/images/shejibg.png';
    this.背景图对象.onload = () => {
      console.log('背景图加载成功: ' + this.背景图对象.src);
      资源加载完成();
    };
    this.背景图对象.onerror = () => {
      console.error('背景图加载失败！检查：subpackages/sub-shejigame/images/shejibg.png 是否存在');
      资源加载完成();
    };

    // 厨师图
    this.厨师图对象 = wx.createImage();
    this.厨师图对象.src = 'subpackages/sub-shejigame/images/chushi.png';
    this.厨师图对象.onload = () => {
      console.log('厨师图加载成功: ' + this.厨师图对象.src);
      资源加载完成();
    };
    this.厨师图对象.onerror = () => {
      console.error('厨师图加载失败！检查：subpackages/sub-shejigame/images/chushi.png 是否存在');
      资源加载完成();
    };

    // 精灵图（动物）
    this.精灵图对象 = wx.createImage();
    this.精灵图对象.src = 'subpackages/sub-shejigame/images/animals.png';
    this.精灵图对象.onload = () => {
      console.log('精灵图加载成功: ' + this.精灵图对象.src);
      资源加载完成();
    };
    this.精灵图对象.onerror = () => {
      console.error('精灵图加载失败！检查：subpackages/sub-shejigame/images/animals.png 是否存在');
      资源加载完成();
    };

    // 子弹图（刀）
    this.子弹图对象 = wx.createImage();
    this.子弹图对象.src = 'subpackages/sub-shejigame/images/dao.png';
    this.子弹图对象.onload = () => {
      console.log('子弹图加载成功: ' + this.子弹图对象.src);
      资源加载完成();
    };
    this.子弹图对象.onerror = () => {
      console.error('子弹图加载失败！检查：subpackages/sub-shejigame/images/dao.png 是否存在');
      资源加载完成();
    };

    // 2. 加载主包共享图片（材料袋图）
    // 路径：/images/cailiaodai.png → 相对项目根目录（minigame-5/）
    this.材料袋图对象 = wx.createImage();
    this.材料袋图对象.src = 'images/cailiaodai.png';
    this.材料袋图对象.onload = () => {
      console.log('材料袋图加载成功: ' + this.材料袋图对象.src);
      资源加载完成();
    };
    this.材料袋图对象.onerror = () => {
      console.error('材料袋图加载失败！检查：minigame-5/images/cailiaodai.png 是否存在');
      资源加载完成();
    };
  }
};

module.exports = 资源加载;
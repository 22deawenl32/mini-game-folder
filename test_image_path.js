// 测试分包图片路径加载
console.log('开始测试图片路径...');

// 测试分包图片绝对路径
function testSubpackageImagePaths() {
  const images = [
    {
      name: '背景图',
      path: '/subpackages/sub-shejigame/images/shejibg.png'
    },
    {
      name: '厨师图',
      path: '/subpackages/sub-shejigame/images/chushi.png'
    },
    {
      name: '精灵图',
      path: '/subpackages/sub-shejigame/images/animals.png'
    },
    {
      name: '子弹图',
      path: '/subpackages/sub-shejigame/images/dao.png'
    }
  ];

  images.forEach(image => {
    const img = wx.createImage();
    img.src = image.path;
    img.onload = () => {
      console.log(`${image.name}加载成功: ${image.path}`);
    };
    img.onerror = () => {
      console.error(`${image.name}加载失败: ${image.path}`);
    };
  });
}

// 测试相对路径
function testRelativePaths() {
  const images = [
    {
      name: '背景图(相对路径)',
      path: './subpackages/sub-shejigame/images/shejibg.png'
    },
    {
      name: '厨师图(相对路径)',
      path: './subpackages/sub-shejigame/images/chushi.png'
    }
  ];

  images.forEach(image => {
    const img = wx.createImage();
    img.src = image.path;
    img.onload = () => {
      console.log(`${image.name}加载成功: ${image.path}`);
    };
    img.onerror = () => {
      console.error(`${image.name}加载失败: ${image.path}`);
    };
  });
}

testSubpackageImagePaths();
// 延迟测试相对路径
setTimeout(testRelativePaths, 1000);

console.log('测试完成，请查看控制台输出');
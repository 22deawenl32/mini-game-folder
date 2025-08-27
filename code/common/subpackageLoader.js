// code/common/subpackageLoader.js
// 分包加载管理器，统一处理分包加载逻辑

const subpackageLoader = {
  // 已加载的分包列表
  loadedSubpackages: {},

  /**
   * 加载指定分包
   * @param {string} name - 分包名称
   * @param {Function} callback - 加载成功后的回调函数
   */
  loadSubpackage(name, callback) {
    // 检查分包是否已加载
    if (this.loadedSubpackages[name]) {
      console.log(`分包 ${name} 已加载，直接执行回调`);
      callback && callback();
      return;
    }

    console.log(`开始加载分包: ${name}`);
    wx.loadSubpackage({
      name: name,
      success: () => {
        console.log(`分包 ${name} 加载成功`);
        this.loadedSubpackages[name] = true;
        callback && callback();
      },
      fail: (err) => {
        console.error(`分包 ${name} 加载失败:`, err);
      },
      complete: () => {
        console.log(`分包 ${name} 加载完成`);
      }
    });
  },

  /**
   * 批量加载多个分包
   * @param {string[]} names - 分包名称数组
   * @param {Function} callback - 所有分包加载成功后的回调函数
   */
  loadSubpackages(names, callback) {
    if (!names || names.length === 0) {
      callback && callback();
      return;
    }

    let loadedCount = 0;
    const totalCount = names.length;

    names.forEach(name => {
      this.loadSubpackage(name, () => {
        loadedCount++;
        if (loadedCount === totalCount) {
          callback && callback();
        }
      });
    });
  },

  /**
   * 检查分包是否已加载
   * @param {string} name - 分包名称
   * @returns {boolean} 是否已加载
   */
  isSubpackageLoaded(name) {
    return !!this.loadedSubpackages[name];
  }
};

module.exports = subpackageLoader;
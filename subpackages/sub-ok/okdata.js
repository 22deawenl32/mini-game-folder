// OK按钮数据
const okButtonData = {
  visible: false,
  enabled: false,
  score: 0, // 切菜得分
  cookingScore: 0, // 开煮得分
  // 存储与OK按钮相关的其他数据
};

module.exports = {
  setVisible: function(visible) {
    okButtonData.visible = visible;
  },
  isVisible: function() {
    return okButtonData.visible;
  },
  setEnabled: function(enabled) {
    okButtonData.enabled = enabled;
  },
  isEnabled: function() {
    return okButtonData.enabled;
  },
  setScore: function(score) {
    okButtonData.score = score;
  },
  getScore: function() {
    return okButtonData.score;
  },
  setCookingScore: function(score) {
    okButtonData.cookingScore = score;
  },
  getCookingScore: function() {
    return okButtonData.cookingScore;
  },
  // 重置OK按钮状态
  reset: function() {
    okButtonData.visible = false;
    okButtonData.enabled = false;
    okButtonData.score = 0;
    okButtonData.cookingScore = 0;
  }
};
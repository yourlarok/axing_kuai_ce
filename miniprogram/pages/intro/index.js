Page({
  data: {
    userGender: "any",
    dimensions: [
      { key: "O", name: "控秩", desc: "规则、计划、整洁与控制感", color: "#ef2b35" },
      { key: "I", name: "智识", desc: "逻辑、理论、科学与思辨", color: "#2c7bd0" },
      { key: "A", name: "务实", desc: "成果、野心、资源与胜负欲", color: "#f6a43a" },
      { key: "E", name: "感性", desc: "共情、关系、忠诚与情绪浓度", color: "#e9546b" },
      { key: "H", name: "谐趣", desc: "幽默、化解尴尬与社交弹性", color: "#35a6a0" },
      { key: "Q", name: "不羁", desc: "反常规、自由、怪趣味与独特性", color: "#8bc34a" },
    ],
  },

  onLoad() {
    const stored = wx.getStorageSync("userGender");
    if (stored) this.setData({ userGender: stored });
  },

  selectGender(e) {
    const gender = (e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.gender) || "any";
    this.setData({ userGender: gender });
    wx.setStorageSync("userGender", gender);
  },

  startQuiz() {
    wx.setStorageSync("userGender", this.data.userGender || "any");
    wx.redirectTo({
      url: "/pages/quiz/index",
    });
  },

  onShareAppMessage() {
    return {
      title: "Drama TV 测测你是谁？快来开整！",
      path: "/pages/index/index",
    };
  },
});

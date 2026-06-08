const { image, resolveImageMap } = require("../../utils/assets");

const homeAssets = {
  homePosterSrc: image("home-poster.png"),
  startImageSrc: image("home_button1.png"),
};

Page({
  data: homeAssets,

  onLoad() {
    resolveImageMap(homeAssets).then((resolvedAssets) => {
      this.setData(resolvedAssets);
    });
  },

  handleStart() {
    wx.navigateTo({
      url: "/pages/intro/index",
    });
  },

  onShareAppMessage() {
    return {
      title: "Drama TV 测测你是谁？快来开整！",
      path: "/pages/index/index",
    };
  },
});

const { buildDetailInsight, SPARKLE_URI, LIGHTNING_URI } = require("../../utils/insights");
const { matchResult, createEmptyScores } = require("../../utils/testEngine");
const { image, resolveImageMap } = require("../../utils/assets");

const decorAssets = {
  sparkleCloud: image("result2/images/黄色四角星.png"),
  lightningCloud: image("result2/images/黄色闪电.png"),
};

Page({
  data: {
    result: {},
    matchPercent: 0,
    insight: {
      cards: [],
      modules: [],
      strengths: [],
      blindspots: [],
      traits: {},
    },
    sparkleUri: SPARKLE_URI,
    lightningUri: LIGHTNING_URI,
  },

  onLoad() {
    resolveImageMap(decorAssets).then((resolved) => {
      const patch = {};
      if (resolved.sparkleCloud && resolved.sparkleCloud.indexOf("cloud://") !== 0) {
        patch.sparkleUri = resolved.sparkleCloud;
      }
      if (resolved.lightningCloud && resolved.lightningCloud.indexOf("cloud://") !== 0) {
        patch.lightningUri = resolved.lightningCloud;
      }
      if (Object.keys(patch).length) this.setData(patch);
    });

    const cached = wx.getStorageSync("measuredInsight");
    const stored = wx.getStorageSync("measuredResult") || {};
    const scores = (cached && cached.scores) || stored.scores || createEmptyScores();
    const userGender = wx.getStorageSync("userGender") || "any";
    const matched = matchResult(scores, { userGender: userGender });
    const result = (cached && cached.result) || matched.result;
    const insight = buildDetailInsight(scores, result);
    this.setData({
      result,
      matchPercent: (cached && cached.matchPercent) || 0,
      insight,
    });
  },

  goBack() {
    wx.navigateBack({
      delta: 1,
      fail: function () {
        wx.redirectTo({
          url: "/pages/result/index",
          fail: function () {
            wx.switchTab({ url: "/pages/index/index", fail: function () {} });
          },
        });
      },
    });
  },

  onShareAppMessage() {
    const result = this.data.result || {};
    return {
      title: "深度画像：我是【" + (result.cnName || result.name || "?") + "】",
      path: "/pages/index/index",
    };
  },
});

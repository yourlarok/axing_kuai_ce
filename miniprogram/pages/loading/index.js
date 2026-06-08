const texts = [
  "正在扫描你的摸鱼记录…",
  "正在分析你的控秩倾向…",
  "正在匹配你的谐趣因子…",
  "正在排除过于离谱的宇宙线…",
  "马上为你揭晓天机！",
];

const TOTAL_DURATION = 2800;

Page({
  data: {
    loadingText: texts[0],
    textIndex: 0,
    percent: 0,
  },

  onLoad() {
    const stepInterval = Math.floor(TOTAL_DURATION / texts.length);

    this.textTimer = setInterval(() => {
      const next = (this.data.textIndex + 1) % texts.length;
      this.setData({
        textIndex: next,
        loadingText: texts[next],
      });
    }, stepInterval);

    // 进度条匀速增长，~50ms 步进
    const startTime = Date.now();
    this.progressTimer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const percent = Math.min(99, Math.round((elapsed / TOTAL_DURATION) * 100));
      this.setData({ percent });
    }, 50);

    this.jumpTimer = setTimeout(() => {
      this.setData({ percent: 100 });
      wx.redirectTo({
        url: "/pages/result/index",
      });
    }, TOTAL_DURATION);
  },

  onUnload() {
    if (this.textTimer) clearInterval(this.textTimer);
    if (this.progressTimer) clearInterval(this.progressTimer);
    if (this.jumpTimer) clearTimeout(this.jumpTimer);
  },
});

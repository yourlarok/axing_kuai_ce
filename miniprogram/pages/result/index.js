const { matchResult, createEmptyScores } = require("../../utils/testEngine");
const { fetchCharacters } = require("../../utils/dbService");
const { buildResultInsight, SPARKLE_URI, LIGHTNING_URI } = require("../../utils/insights");
const { image, resolveImage, resolveImageMap } = require("../../utils/assets");

const RADAR_SIZE = 260;

const pageAssets = {
  stampMatched: image("result2/images/邮戳.png"),
  sparkleCloud: image("result2/images/黄色四角星.png"),
  lightningCloud: image("result2/images/黄色闪电.png"),
};

Page({
  data: {
    activeIndex: 0,
    pageCount: 4,
    result: {},
    stickerSrc: "",
    cards: [],
    tags: [],
    radar: { svgUri: "" },
    analysisCards: [],
    shareQuote: { main: "", sub: "" },
    matchPercent: 0,
    barWidths: [0, 0, 0, 0, 0, 0],
    decor: { hero: { sparkles: [], lightnings: [] }, radar: { sparkles: [], lightnings: [] }, bars: { sparkles: [], lightnings: [] }, analysis: { sparkles: [], lightnings: [] }, share: { sparkles: [], lightnings: [] } },
    assets: Object.assign({}, pageAssets, {
      sparkleUri: SPARKLE_URI,
      lightningUri: LIGHTNING_URI,
      doodleCurveUri: "",
      cardDoodleUri: "",
      heroLabelScribble: "",
    }),
    showShareSheet: false,
    moduleVisible: [false, false, false, false],
  },

  onLoad() {
    const stored = wx.getStorageSync("measuredResult") || {};
    const scores = stored.scores || createEmptyScores();
    resolveImageMap(pageAssets).then((resolvedAssets) => {
      const merged = Object.assign({}, this.data.assets, resolvedAssets);
      if (resolvedAssets.sparkleCloud && resolvedAssets.sparkleCloud.indexOf("cloud://") !== 0) {
        merged.sparkleUri = resolvedAssets.sparkleCloud;
      }
      if (resolvedAssets.lightningCloud && resolvedAssets.lightningCloud.indexOf("cloud://") !== 0) {
        merged.lightningUri = resolvedAssets.lightningCloud;
      }
      this.setData({ assets: merged });
    });
    this.renderResult(scores);
  },

  renderResult(scores) {
    const userGender = wx.getStorageSync("userGender") || "any";
    const matched = matchResult(scores, { userGender: userGender });
    fetchCharacters()
      .then((characters) => {
        if (characters[matched.result.id]) {
          const remote = characters[matched.result.id];
          const localProfile = matched.result.profile || {};
          const remoteProfile = remote.profile || {};
          // 深合并 profile：远端字段优先，但本地新增的 who/why/connectionDeep/tipDeep 字段保留
          const mergedProfile = Object.assign({}, localProfile, remoteProfile);
          if (!mergedProfile.who && localProfile.who) mergedProfile.who = localProfile.who;
          if (!mergedProfile.why && localProfile.why) mergedProfile.why = localProfile.why;
          if (!mergedProfile.connectionDeep && localProfile.connectionDeep) mergedProfile.connectionDeep = localProfile.connectionDeep;
          if (!mergedProfile.tipDeep && localProfile.tipDeep) mergedProfile.tipDeep = localProfile.tipDeep;
          // 远端没有 gender 字段时保留本地 gender
          const merged = Object.assign({}, matched.result, remote, { profile: mergedProfile });
          if (!merged.gender && matched.result.gender) merged.gender = matched.result.gender;
          matched.result = merged;
        }
        this.applyMatchedResult(matched);
      })
      .catch(() => {
        this.applyMatchedResult(matched);
      });
  },

  applyMatchedResult(matched) {
    const result = matched.result;
    const insight = buildResultInsight(matched.scores, result, { radarSize: RADAR_SIZE });
    const matchPercent = this.calculateMatchPercent(matched.scores, result.vector || {});
    const stickerFile = result.assets && result.assets.sticker ? image(result.assets.sticker) : "";

    wx.setStorageSync("measuredInsight", {
      result,
      scores: matched.scores,
      matchPercent,
      insight,
    });

    resolveImage(stickerFile).then((stickerSrc) => {
      this.setData(
        {
          result,
          stickerSrc,
          cards: insight.cards,
          tags: insight.tags,
          radar: insight.radar,
          analysisCards: insight.analysisCards,
          shareQuote: insight.shareQuote,
          matchPercent,
          decor: insight.decor,
          assets: Object.assign({}, this.data.assets, insight.assets),
        },
        () => {
          this.startEntranceAnimation();
          this.animateBars(insight.cards);
        }
      );
    });
  },

  startEntranceAnimation() {
    [0, 1, 2, 3, 4].forEach((index) => {
      setTimeout(() => {
        const visible = (this.data.moduleVisible || []).slice();
        visible[index] = true;
        this.setData({ moduleVisible: visible });
      }, 60 + index * 50);
    });
  },

  animateBars(cards) {
    (cards || []).forEach((card, index) => {
      const delay = 300 + Math.floor(Math.random() * 400);
      setTimeout(() => {
        const widths = (this.data.barWidths || []).slice();
        widths[index] = card.percent;
        this.setData({ barWidths: widths });
      }, delay);
    });
  },

  calculateMatchPercent(scores, vector) {
    const keys = ["O", "I", "A", "E", "H", "Q"];
    const distance = keys.reduce(function (sum, key) {
      const diff = (scores[key] || 0) - (vector[key] || 0);
      return sum + diff * diff;
    }, 0);
    const percent = Math.round(96 - Math.sqrt(distance) * 3.2);
    return Math.max(72, Math.min(99, percent));
  },

  onSwiperChange(e) {
    this.setData({ activeIndex: e.detail.current });
  },

  goToPage(e) {
    const index = Number(e.currentTarget.dataset.index);
    if (Number.isNaN(index)) return;
    this.setData({ activeIndex: index });
  },

  goDetail() {
    wx.navigateTo({
      url: "/pages/detail/index",
    });
  },

  openShareSheet() {
    this.setData({ showShareSheet: true });
  },

  closeShareSheet() {
    this.setData({ showShareSheet: false });
  },

  shareQuoteCard() {
    this.setData({ showShareSheet: false });
    if (!wx.showShareImageMenu) {
      wx.showToast({ title: "请升级微信版本后再试", icon: "none" });
      return;
    }
    wx.showLoading({ title: "生成金句卡", mask: true });
    this.composeQuoteImage()
      .then((path) => {
        wx.hideLoading();
        wx.showShareImageMenu({
          path,
          fail: (err) => {
            if (err && err.errMsg && err.errMsg.indexOf("cancel") !== -1) return;
            wx.previewImage({ current: path, urls: [path] });
          },
        });
      })
      .catch((err) => {
        console.warn("金句卡生成失败", err);
        wx.hideLoading();
        wx.showToast({ title: "图片生成失败，请重试", icon: "none" });
      });
  },

  sharePoster() {
    this.setData({ showShareSheet: false });
    wx.navigateTo({
      url: "/pages/poster/index",
    });
  },

  composeQuoteImage() {
    const W = 750;
    const H = 1000;
    const ctx = wx.createCanvasContext("quoteCanvas", this);
    const result = this.data.result || {};
    const quote = this.data.shareQuote || {};

    return new Promise((resolve, reject) => {
      // 1) 红底
      ctx.setFillStyle("#ef2b35");
      ctx.fillRect(0, 0, W, H);

      // 2) 米色纸卡（含偏移阴影 + 黑边）
      const cardX = 60;
      const cardY = 90;
      const cardW = W - 120;
      const cardH = H - 180;

      ctx.setFillStyle("rgba(0,0,0,0.18)");
      this.roundRectPath(ctx, cardX + 8, cardY + 8, cardW, cardH, 32);
      ctx.fill();

      ctx.setFillStyle("#FFF8E7");
      this.roundRectPath(ctx, cardX, cardY, cardW, cardH, 32);
      ctx.fill();

      ctx.setStrokeStyle("#1a1a1a");
      ctx.setLineWidth(6);
      this.roundRectPath(ctx, cardX, cardY, cardW, cardH, 32);
      ctx.stroke();

      // 3) 顶 / 底两条黄胶带
      this.drawCanvasTape(ctx, cardX + 80, cardY - 22, 110, 40, -8);
      this.drawCanvasTape(ctx, cardX + cardW - 190, cardY + cardH - 18, 110, 40, 6);

      // 4) 黄色 label "我的美剧人设"
      this.drawCanvasLabel(ctx, "我的美剧人设", W / 2, cardY + 80);

      // 5) 主金句（红色大字）
      const main = quote.main || "我居然是" + (result.cnName || result.name || "?");
      ctx.setFillStyle("#B1201C");
      ctx.setTextAlign("center");
      ctx.setTextBaseline("middle");
      const mainSize = main.length > 12 ? 56 : 70;
      ctx.font = "bold " + mainSize + 'px "ZCOOLKuaiLe", "STKaiti", "KaiTi", sans-serif';
      const mainY = cardY + 280;
      this.drawWrappedCenter(ctx, main, W / 2, mainY, cardW - 120, mainSize * 1.3, 2);

      // 6) 副金句
      if (quote.sub) {
        ctx.setFillStyle("rgba(26,26,26,0.78)");
        ctx.font = 'italic 32px "ZCOOLKuaiLe", "PingFang SC", sans-serif';
        this.drawWrappedCenter(ctx, quote.sub, W / 2, mainY + mainSize * 1.5 + 30, cardW - 140, 44, 2);
      }

      // 7) 底部分割虚线
      const dividerY = cardY + cardH - 160;
      ctx.setStrokeStyle("rgba(26,26,26,0.28)");
      ctx.setLineWidth(2);
      ctx.setLineDash && ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(cardX + 40, dividerY);
      ctx.lineTo(cardX + cardW - 40, dividerY);
      ctx.stroke();
      ctx.setLineDash && ctx.setLineDash([]);

      // 8) 角色信息
      ctx.setTextAlign("left");
      ctx.setTextBaseline("middle");
      ctx.setFillStyle("#1a1a1a");
      ctx.font = 'bold 30px "ZCOOLKuaiLe", "PingFang SC", sans-serif';
      ctx.fillText(result.cnName || "", cardX + 40, dividerY + 50);

      ctx.setFillStyle("rgba(26,26,26,0.65)");
      ctx.font = 'bold 22px "PermanentMarker", "Arial Black", sans-serif';
      ctx.fillText(result.name || "", cardX + 40, dividerY + 88);

      ctx.setTextAlign("right");
      ctx.setFillStyle("rgba(26,26,26,0.6)");
      ctx.font = 'bold 22px "PermanentMarker", "Arial Black", sans-serif';
      ctx.fillText("Drama TV · 测了么", cardX + cardW - 40, dividerY + 70);

      ctx.draw(false, () => {
        wx.canvasToTempFilePath(
          {
            canvasId: "quoteCanvas",
            width: W,
            height: H,
            destWidth: W * 2,
            destHeight: H * 2,
            fileType: "png",
            success: (res) => resolve(res.tempFilePath),
            fail: reject,
          },
          this
        );
      });
    });
  },

  drawCanvasLabel(ctx, text, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((-2 * Math.PI) / 180);
    ctx.font = 'bold 26px "ZCOOLKuaiLe", "PingFang SC", sans-serif';
    const textW = ctx.measureText(text).width;
    const padX = 32;
    const padY = 14;
    const w = textW + padX * 2;
    const h = 26 + padY * 2;
    ctx.setFillStyle("#F4D03F");
    this.roundRectPath(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.fill();
    ctx.setStrokeStyle("#1a1a1a");
    ctx.setLineWidth(4);
    this.roundRectPath(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.stroke();
    ctx.setFillStyle("#1a1a1a");
    ctx.setTextAlign("center");
    ctx.setTextBaseline("middle");
    ctx.fillText(text, 0, 2);
    ctx.restore();
  },

  drawCanvasTape(ctx, x, y, w, h, deg) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.setFillStyle("rgba(244, 208, 63, 0.75)");
    this.roundRectPath(ctx, -w / 2, -h / 2, w, h, 10);
    ctx.fill();
    ctx.setStrokeStyle("rgba(26,26,26,0.7)");
    ctx.setLineWidth(4);
    this.roundRectPath(ctx, -w / 2, -h / 2, w, h, 10);
    ctx.stroke();
    ctx.restore();
  },

  roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  },

  drawWrappedCenter(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const chars = String(text || "").split("");
    const lines = [];
    let line = "";
    const limit = maxLines || 99;
    for (let i = 0; i < chars.length; i++) {
      const next = line + chars[i];
      if (ctx.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = chars[i];
        if (lines.length >= limit) break;
      } else {
        line = next;
      }
    }
    if (lines.length < limit && line) lines.push(line);
    if (lines.length === limit) {
      let last = lines[limit - 1];
      while (ctx.measureText(last + "…").width > maxWidth && last.length > 1) {
        last = last.slice(0, -1);
      }
      const usedLen = lines.join("").length;
      if (chars.length > usedLen) lines[limit - 1] = last + "…";
    }
    const startY = y - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((item, index) => {
      ctx.fillText(item, x, startY + index * lineHeight);
    });
  },

  onShareAppMessage() {
    const result = this.data.result || {};
    return {
      title: "我居然是【" + (result.cnName || result.name || "?") + "】？快进来看看你是谁！",
      path: "/pages/index/index",
    };
  },

  onShareTimeline() {
    const result = this.data.result || {};
    return {
      title: "我居然是【" + (result.cnName || result.name || "?") + "】？测了么 · Drama TV",
    };
  },
});

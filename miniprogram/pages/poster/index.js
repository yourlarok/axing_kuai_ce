const { matchResult, createEmptyScores } = require("../../utils/testEngine");
const { fetchCharacters } = require("../../utils/dbService");
const { buildDimensionCards } = require("../../utils/insights");
const { image, resolveImage, resolveImageMap } = require("../../utils/assets");

const pageAssets = {
  bg: image("result2/images/背景面板.png"),
  stamp: image("result2/images/奖章图.png"),
  decoBottomRight: image("result2/images/无色四角星.png"),
  sparkleMain: image("result2/images/v525_52.png"),
  showTagBg: image("result2/images/黄色书名条.png"),
  tagBlue: image("result2/images/蓝色标签卡.png"),
  tagRed: image("result2/images/红色标签卡.png"),
  tagYellow: image("result2/images/黄色标签卡.png"),
  tagGreen: image("result2/images/绿色标签卡.png"),
  quoteBox: image("result2/images/v525_67.png"),
  tinyStar: image("result2/images/v525_97.png"),
};

Page({
  data: {
    assets: pageAssets,
    result: {},
    scores: {},
    stickerSrc: "",
    displayTags: [],
    dimensionCards: [],
    matchPercent: 0,
    matchBarWidth: 0,
    stars: [true, true, true, true, false],
    matchTitleDisplay: "TOP HERO",
    isSaving: false,
  },

  onLoad() {
    const stored = wx.getStorageSync("measuredResult") || {};
    resolveImageMap(pageAssets).then((assets) => {
      this.setData({ assets });
    });
    this.renderResult(stored.scores || createEmptyScores());
  },

  renderResult(scores) {
    const userGender = wx.getStorageSync("userGender") || "any";
    const matched = matchResult(scores, { userGender: userGender });
    fetchCharacters()
      .then((characters) => {
        if (characters[matched.result.id]) {
          matched.result = Object.assign({}, matched.result, characters[matched.result.id]);
        }
        this.applyMatchedResult(matched);
      })
      .catch(() => {
        this.applyMatchedResult(matched);
      });
  },

  applyMatchedResult(matched) {
    const result = matched.result;
    const stickerFile = result.assets && result.assets.sticker
      ? image(result.assets.sticker)
      : "";
    const matchPercent = this.calculateMatchPercent(matched.scores, result.vector || {});
    const stars = this.buildStars(matchPercent);
    const dimensionCards = buildDimensionCards(matched.scores);

    resolveImage(stickerFile).then((stickerSrc) => {
      this.setData({
        result,
        matchTitleDisplay: result.matchTitle || "TOP HERO",
        scores: matched.scores,
        stickerSrc,
        displayTags: this.normalizeTags(result.tags || []),
        dimensionCards,
        matchPercent,
        matchBarWidth: Math.max(8, Math.min(100, matchPercent)),
        stars,
      });
    });
  },

  normalizeTags(tags) {
    const fallback = ["人设高亮", "剧集灵魂", "关系关键词", "隐藏人格"];
    return fallback.map(function (text, index) {
      return tags[index] || text;
    });
  },

  buildStars(matchPercent) {
    const filledCount = Math.max(1, Math.min(5, Math.round(matchPercent / 20)));
    return [0, 1, 2, 3, 4].map(function (index) {
      return index < filledCount;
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

  saveAsImage() {
    if (this.data.isSaving) return;
    this.setData({ isSaving: true });
    wx.showLoading({ title: "生成图片中", mask: true });

    this.createPosterImage()
      .then((path) => {
        wx.hideLoading();
        this.setData({ isSaving: false });
        if (wx.showShareImageMenu) {
          wx.showShareImageMenu({
            path,
            fail: (err) => {
              if (err && err.errMsg && err.errMsg.indexOf("cancel") !== -1) return;
              wx.previewImage({ current: path, urls: [path] });
            },
          });
          return;
        }
        wx.previewImage({ current: path, urls: [path] });
      })
      .catch((err) => {
        console.warn("生成海报失败", err);
        wx.hideLoading();
        this.setData({ isSaving: false });
        wx.showToast({ title: "图片生成失败，请重试", icon: "none" });
      });
  },

  createPosterImage() {
    const width = 750;
    const height = 1280;
    const ctx = wx.createCanvasContext("posterCanvas", this);
    const data = this.data;
    const result = data.result || {};
    const assets = data.assets || {};

    return Promise.all([
      this.getImageInfo(assets.bg),
      this.getImageInfo(assets.stamp),
      this.getImageInfo(assets.showTagBg),
      this.getImageInfo(assets.tagBlue),
      this.getImageInfo(assets.tagRed),
      this.getImageInfo(assets.tagYellow),
      this.getImageInfo(assets.tagGreen),
      this.getImageInfo(assets.quoteBox),
      this.getImageInfo(data.stickerSrc),
    ]).then((images) => {
      const [bg, stamp, showTagBg, tagBlue, tagRed, tagYellow, tagGreen, quoteBox, sticker] = images;

      ctx.setFillStyle("#ef2b35");
      ctx.fillRect(0, 0, width, height);
      if (bg) ctx.drawImage(bg.path, 0, 0, 750, 1280);
      if (stamp) ctx.drawImage(stamp.path, 548, 18, 150, 150);
      if (sticker) ctx.drawImage(sticker.path, 275, 245, 410, 470);
      if (showTagBg) ctx.drawImage(showTagBg.path, 292, 160, 240, 128);

      this.drawText(ctx, data.matchTitleDisplay || "TOP HERO", 52, 84, 28, "#050505", "bold");
      this.drawText(ctx, result.name || "", 52, 135, 62, "#b1201c", "bold");
      this.drawText(ctx, result.cnName || "", 52, 205, 42, "#050505", "bold");
      this.drawText(ctx, "《" + (result.show || "") + "》", 340, 220, 26, "#050505", "bold", { rotate: -5, align: "center" });

      const tagImages = [tagBlue, tagRed, tagYellow, tagGreen];
      const tagPositions = [
        { x: 36, y: 335, w: 193, h: 92, r: -5, color: "#050505" },
        { x: 75, y: 386, w: 187, h: 77, r: 0, color: "#ffffff" },
        { x: 105, y: 432, w: 201, h: 85, r: 0, color: "#050505" },
        { x: 48, y: 492, w: 208, h: 85, r: -4, color: "#050505" },
      ];
      tagPositions.forEach((pos, index) => {
        const img = tagImages[index];
        this.drawRotated(ctx, pos.x, pos.y, pos.w, pos.h, pos.r, () => {
          if (img) {
            ctx.drawImage(img.path, 0, 0, pos.w, pos.h);
          } else {
            ctx.setFillStyle(["#66c8ee", "#ef2b35", "#f5d820", "#8bc34a"][index]);
            ctx.fillRect(0, 0, pos.w, pos.h);
          }
          this.drawText(ctx, "#" + (data.displayTags[index] || ""), 24, 54, 24, pos.color, "bold");
        });
      });

      this.drawText(ctx, "契合度", 60, 625, 22, "#050505", "bold");
      this.drawText(ctx, (data.matchPercent || 0) + "%", 60, 667, 38, "#050505", "bold");
      this.drawStars(ctx, 130, 650, data.stars || []);
      this.drawMatchBar(ctx, 60, 690, 180, 10, data.matchPercent || 0);

      if (quoteBox) ctx.drawImage(quoteBox.path, 31, 720, 666, 204);
      this.drawWrappedText(ctx, result.famousQuote || "", 60, 800, 630, 38, 48, "#b1201c", {
        align: "center", maxLines: 3, fontFamily: "serif", italic: true, bold: true,
      });

      this.drawText(ctx, "画像简评", 42, 930, 32, "#050505", "bold");
      this.drawDimensionCards(ctx, data.dimensionCards || [], 33, 980);
      this.drawBrand(ctx, width, height);

      return new Promise((resolve, reject) => {
        ctx.draw(false, () => {
          wx.canvasToTempFilePath(
            {
              canvasId: "posterCanvas",
              width, height,
              destWidth: width * 2,
              destHeight: height * 2,
              fileType: "png",
              success: (res) => resolve(res.tempFilePath),
              fail: reject,
            },
            this
          );
        });
      });
    });
  },

  getImageInfo(src) {
    if (!src) return Promise.resolve(null);
    return new Promise((resolve) => {
      wx.getImageInfo({
        src,
        success: resolve,
        fail: (err) => {
          console.warn("图片读取失败", src, err);
          resolve(null);
        },
      });
    });
  },

  drawText(ctx, text, x, y, size, color, weight, options) {
    const opts = options || {};
    ctx.save();
    if (opts.rotate) {
      ctx.translate(x, y);
      ctx.rotate((opts.rotate * Math.PI) / 180);
      x = 0; y = 0;
    }
    ctx.setFillStyle(color || "#050505");
    ctx.setFontSize(size);
    ctx.setTextAlign(opts.align || "left");
    ctx.setTextBaseline("alphabetic");
    ctx.font = (weight === "bold" ? "bold " : "") + size + "px sans-serif";
    ctx.fillText(text || "", x, y);
    ctx.restore();
  },

  drawWrappedText(ctx, text, x, y, maxWidth, size, lineHeight, color, options) {
    const opts = options || {};
    const chars = String(text || "").split("");
    const lines = [];
    let line = "";
    chars.forEach((char) => {
      const next = line + char;
      if (ctx.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = char;
      } else {
        line = next;
      }
    });
    if (line) lines.push(line);

    const maxLines = opts.maxLines || lines.length;
    ctx.save();
    ctx.setFillStyle(color || "#050505");
    ctx.setFontSize(size);
    ctx.setTextAlign(opts.align || "left");
    ctx.font = (opts.italic ? "italic " : "") + (opts.bold ? "bold " : "") + size + "px " + (opts.fontFamily || "sans-serif");
    lines.slice(0, maxLines).forEach((item, index) => {
      const drawX = opts.align === "center" ? x + maxWidth / 2 : x;
      ctx.fillText(item, drawX, y + index * lineHeight);
    });
    ctx.restore();
  },

  drawRotated(ctx, x, y, width, height, rotate, draw) {
    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate((rotate * Math.PI) / 180);
    ctx.translate(-width / 2, -height / 2);
    draw();
    ctx.restore();
  },

  drawStars(ctx, x, y, stars) {
    ctx.save();
    ctx.setFontSize(22);
    ctx.font = "bold 22px sans-serif";
    (stars || []).forEach((filled, index) => {
      ctx.setFillStyle(filled ? "#f5d820" : "#ffffff");
      ctx.fillText("★", x + index * 22, y);
    });
    ctx.restore();
  },

  drawMatchBar(ctx, x, y, width, height, percent) {
    ctx.save();
    ctx.setFillStyle("#fff8e4");
    ctx.setStrokeStyle("#050505");
    ctx.setLineWidth(2);
    ctx.fillRect(x, y, width, height);
    ctx.strokeRect(x, y, width, height);
    ctx.setFillStyle("#e51c23");
    ctx.fillRect(x + 2, y + 2, Math.max(4, (width - 4) * Math.min(percent, 100) / 100), height - 4);
    ctx.restore();
  },

  drawDimensionCards(ctx, cards, x, y) {
    const cardWidth = 215;
    const cardHeight = 108;
    const gap = 14;
    (cards || []).slice(0, 6).forEach((card, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      const left = x + col * (cardWidth + gap);
      const top = y + row * (cardHeight + gap);
      ctx.setFillStyle("#fff4d9");
      ctx.setStrokeStyle("#050505");
      ctx.setLineWidth(3);
      ctx.fillRect(left, top, cardWidth, cardHeight);
      ctx.strokeRect(left, top, cardWidth, cardHeight);
      ctx.setFillStyle(card.color || "#050505");
      ctx.fillRect(left, top, cardWidth, 8);
      this.drawText(ctx, card.name || "", left + 12, top + 34, 22, "#050505", "bold");
      this.drawText(ctx, (card.levelLabel || "") + " · " + (card.percent || 0) + "%", left + 100, top + 34, 16, card.color || "#050505", "bold");
      this.drawWrappedText(ctx, card.comment || "", left + 12, top + 64, cardWidth - 24, 16, 20, "#4a4a4a", {
        maxLines: 2, bold: true,
      });
    });
  },

  drawBrand(ctx, width, height) {
    ctx.save();
    ctx.setFillStyle("#050505");
    ctx.fillRect(width / 2 - 120, height - 54, 135, 32);
    this.drawText(ctx, "Drama TV", width / 2 - 105, height - 31, 22, "#ffffff", "bold");
    this.drawText(ctx, "测了么", width / 2 + 35, height - 31, 24, "#050505", "bold");
    ctx.restore();
  },

  goBack() {
    wx.navigateBack({ fail: function () {} });
  },

  onShareAppMessage() {
    const result = this.data.result || {};
    return {
      title: "我居然是【" + (result.cnName || result.name || "?") + "】？快进来看看你是谁！",
      path: "/pages/index/index",
    };
  },
});

// 发布前把 miniprogram/images 整个目录上传到云存储的 assets/ 目录，
// 然后把这里改成实际云文件前缀，例如：
// const CLOUD_ASSET_BASE = "cloud://cloud1-xxxx.xxxx/assets";
// 留空时走本地 ../../images/，便于开发者工具本地预览。
const CLOUD_ASSET_BASE = "cloud://cloud1-1gkack4t6acc2c63.636c-cloud1-1gkack4t6acc2c63-1412434210/assets";

// 字体文件清单：上传到 assets/fonts/ 后即可生效；未上传时静默回退到系统字体
const FONT_FACES = [
  {
    family: "ZCOOLKuaiLe",
    path: "fonts/ZCOOLKuaiLe-Regular.ttf",
    desc: { weight: "normal", style: "normal" },
  },
  {
    family: "PermanentMarker",
    path: "fonts/PermanentMarker-Regular.ttf",
    desc: { weight: "normal", style: "normal" },
  },
];

function normalizeBase(base) {
  return base ? base.replace(/\/$/, "") + "/" : "";
}

function image(path, localPrefix) {
  const base = normalizeBase(CLOUD_ASSET_BASE);
  if (base) return base + path;
  return (localPrefix || "../../images/") + path;
}

function isCloudFile(src) {
  return typeof src === "string" && src.indexOf("cloud://") === 0;
}

function resolveImage(src) {
  if (!isCloudFile(src) || !wx.cloud || !wx.cloud.getTempFileURL) {
    return Promise.resolve(src);
  }

  return wx.cloud
    .getTempFileURL({
      fileList: [src],
    })
    .then(function (res) {
      const file = res.fileList && res.fileList[0];
      if (file && file.status !== 0) {
        console.warn("云存储图片获取失败", file.fileID, file.errMsg);
      }
      return (file && file.tempFileURL) || src;
    })
    .catch(function (err) {
      console.warn("云存储图片获取失败", src, err);
      return src;
    });
}

function resolveImageMap(map) {
  const keys = Object.keys(map || {});
  const fileList = keys
    .map(function (key) {
      return map[key];
    })
    .filter(isCloudFile);

  if (!fileList.length || !wx.cloud || !wx.cloud.getTempFileURL) {
    return Promise.resolve(map);
  }

  return wx.cloud
    .getTempFileURL({
      fileList,
    })
    .then(function (res) {
      const urlMap = (res.fileList || []).reduce(function (result, file) {
        if (file.status !== 0) {
          console.warn("云存储图片获取失败", file.fileID, file.errMsg);
        }
        if (file.fileID && file.tempFileURL) {
          result[file.fileID] = file.tempFileURL;
        }
        return result;
      }, {});

      return keys.reduce(function (result, key) {
        result[key] = urlMap[map[key]] || map[key];
        return result;
      }, {});
    })
    .catch(function (err) {
      console.warn("云存储图片批量获取失败", err);
      return map;
    });
}

function loadGlobalFonts() {
  if (!wx.loadFontFace || !FONT_FACES.length) return Promise.resolve([]);

  const fontPathMap = FONT_FACES.reduce(function (map, font) {
    map[font.family] = normalizeBase(CLOUD_ASSET_BASE) + font.path;
    return map;
  }, {});

  return resolveImageMap(fontPathMap).then(function (resolved) {
    const tasks = FONT_FACES.map(function (font) {
      const url = resolved[font.family];
      if (!url) return Promise.resolve({ family: font.family, status: "skip" });

      return new Promise(function (done) {
        wx.loadFontFace({
          family: font.family,
          source: 'url("' + url + '")',
          desc: font.desc,
          global: true,
          scopes: ["webview", "native"],
          success: function () {
            done({ family: font.family, status: "ok" });
          },
          fail: function (err) {
            console.warn("字体加载失败", font.family, err && err.errMsg);
            done({ family: font.family, status: "fail" });
          },
        });
      });
    });
    return Promise.all(tasks);
  });
}

module.exports = {
  CLOUD_ASSET_BASE,
  image,
  resolveImage,
  resolveImageMap,
  loadGlobalFonts,
};

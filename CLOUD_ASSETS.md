# 云存储图片迁移说明

本项目上传失败的原因是 `miniprogram/images` 下图片资源约 61MB，超过微信小程序主包 2MB 限制。当前代码已经改为支持云存储资源，并在 `project.config.json` 中忽略本地 `miniprogram/images`，上传包不会再带这些大图。

## 1. 上传目录结构

请在微信开发者工具或云开发控制台中，把本地：

```text
miniprogram/images/
```

整体上传到云存储的：

```text
assets/
```

最终云端应保持这样的相对路径：

```text
assets/home-poster.png
assets/home_button1.png
assets/result2/images/背景面板.png
assets/result2/images/奖章图.png
assets/result2/images/蓝色标签卡.png
assets/characters/walter/sticker.png
assets/characters/monica/sticker.png
...
```

必须保持 `assets/` 下面的目录结构和本地 `images/` 下面一致。

## 2. 填写云存储前缀

上传任意一个文件后，在云开发控制台复制它的 `fileID`。例如某个文件显示为：

```text
cloud://cloud1-xxxx.xxxx/assets/home-poster.png
```

那么云存储前缀就是去掉文件名后的部分：

```text
cloud://cloud1-xxxx.xxxx/assets
```

然后修改：

```text
miniprogram/utils/assets.js
```

把：

```js
const CLOUD_ASSET_BASE = "";
```

改成：

```js
const CLOUD_ASSET_BASE = "cloud://cloud1-xxxx.xxxx/assets";
```

注意不要在末尾写 `/`，代码会自动补。

## 3. 本地预览与正式上传

- `CLOUD_ASSET_BASE` 留空：本地预览走 `../../images/`，适合开发调试。
- `CLOUD_ASSET_BASE` 填云存储前缀：正式上传走云存储图片，适合体验版 / 正式版。

因为 `project.config.json` 已经忽略 `miniprogram/images`，所以正式上传前必须填好 `CLOUD_ASSET_BASE`，否则线上图片会丢失。

## 4. 已改造的图片入口

当前已改造：

- 首页海报：`home-poster.png`
- 首页按钮：`home_button1.png`
- 结果页背景 / 奖章 / 标签卡 / 名言卡 / 装饰图
- 结果页角色 sticker：`characters/<id>/sticker.png`

## 5. 上传后验证

1. 开发者工具中把 `CLOUD_ASSET_BASE` 填成云存储前缀。
2. 点「编译」检查首页和结果页图片是否正常。
3. 点「详情 → 本地设置」，保持「不校验合法域名」可以用于开发；体验版 / 正式版使用 `cloud://` fileID 不需要配置 request 合法域名。
4. 点「上传」，主包大小应降到 2MB 以下。

## 6. 如果云文件不能显示

优先检查：

- `CLOUD_ASSET_BASE` 是否复制完整，通常包含 `cloud://` 和环境资源标识。
- 云端目录是否叫 `assets/`，而不是 `images/`。
- 云端路径是否保留中文文件名，例如 `assets/result2/images/背景面板.png`。
- 云存储权限是否允许小程序读取。建议资源文件设为「所有用户可读」或使用默认云文件读取权限。

# 发布部署准备清单（测了么 · Drama TV）

本文档汇总「测了么」从代码到上线的全部步骤，按顺序操作即可发布。

---

## 1. 环境与版本号

- 微信开发者工具：使用 `Stable` 通道、基础库 `2.20.1` 及以上（与 `project.config.json` 中 `libVersion` 一致）
- AppID：`wxb1749021b07a12e4`（已写入 `project.config.json`，发布到该账号下）
- 云开发环境 ID：`cloud1-1gkack4t6acc2c63`（在 `app.js` 的 `globalData.env`）

> 如果换账号 / 环境上线，必须同时改 `project.config.json` 的 `appid` 和 `app.js` 的 `globalData.env`。

## 2. 代码自检

### 2.1 页面注册顺序

`miniprogram/app.json` 的 `pages` 字段（顺序即首页位置）：

```
pages/index/index      → 首屏海报
pages/intro/index      → 理论介绍 + 开始答题
pages/quiz/index       → 答题
pages/loading/index    → 答题完成动画
pages/result/index     → 结果页（角色 + 契合度 + 画像简评）
pages/detail/index     → 深度画像
pages/example/index    → 老示例（保留参考，不入主链路）
```

### 2.2 资源检查

- `miniprogram/images/result2/images/` 全部图片必须存在
- `miniprogram/images/characters/<id>/sticker.png` 共 10 个角色，必须存在
- `miniprogram/images/home-poster.png`、`miniprogram/images/home_button1.png` 必须存在

### 2.3 体积控制

主包限制 2MB，整体限制 20MB。检查方式：开发者工具 → 详情 → 性能与体积。
如超限：把不入主链路的图片放到云存储或拆分包。

### 2.4 关键路径走查

模拟器或真机预览，依次走通：

1. 首页点开整 → 进入理论介绍页
2. 理论介绍页 → 「我准备好了，开始答题」 → 答题页
3. 答题页完成 → loading 动画 → 结果页
4. 结果页：人物名 / 名言 / 契合度 / 画像简评 / 查看详情按钮
5. 结果页「查看详情」 → 详情页：6 维卡 / 性格特质 / 强点 / 补足点
6. 结果页「炫耀给朋友」打开微信原生分享面板

## 3. 云开发部署

仅在使用云端题库 / 角色库（推荐生产环境）时需要。

### 3.1 上传云函数

在开发者工具的 `cloudfunctions/quickstartFunctions` 上右键 → 上传并部署：云端安装依赖。

### 3.2 初始化集合

调用云函数 `quickstartFunctions`，传 `event.type = "seedCelemeDatabase"`，会自动创建：

- `questions`（题目）
- `characters`（角色库）
- `dimensions`（维度元信息）
- `test_records`（用户测评记录，可选）

并把 `cloudfunctions/quickstartFunctions/seedData/` 里的本地数据写入。

如需重置：传 `{ type: "seedCelemeDatabase", force: true }`。

### 3.3 集合权限

云开发控制台 → 数据库 → 每个集合的权限：

| 集合 | 推荐权限 |
| --- | --- |
| `questions` | 仅创建者可写、所有用户可读 |
| `characters` | 仅创建者可写、所有用户可读 |
| `dimensions` | 仅创建者可写、所有用户可读 |
| `test_records` | 仅创建者可写、仅创建者可读 |

### 3.4 兜底策略

`utils/dbService.js` 已实现「云端拉不到则使用本地数据」，所以即便云端没初始化，小程序也能跑，但分析结果以本地为准。

## 4. 发布配置

### 4.1 微信公众平台后台

登录 [mp.weixin.qq.com](https://mp.weixin.qq.com) → 用绑定该 AppID 的账号。

- 设置 → 基本设置：
  - 小程序名称、头像、简介、服务类目（建议选择「工具 / 效率」或「文娱 / 影音」）
  - 隐私协议链接、用户使用须知（如果有收集用户行为，需要勾选）
- 设置 → 第三方设置：
  - 如果用云开发，无需配置 request 合法域名
  - 如果以后接入自定义字体 CDN：把 CDN 域名加到 `downloadFile 合法域名`

### 4.2 隐私接口声明（必做）

打开微信开发者工具 → 详情 → 本地设置 → 检查是否使用 `wx.getStorageSync` 等接口。
进入 mp 后台 → 设置 → 服务内容声明 → 用户隐私保护指引：勾选实际使用到的接口（本项目使用 `wx.getStorageSync`、`wx.setStorageSync`，无获取用户信息）。

提交一份 `用户隐私保护指引` 文本，2024 年起强制要求。

### 4.3 分享 / 朋友圈配置

`pages/result/index.js` 已实现 `onShareAppMessage`。如需朋友圈分享：在每个页面的 `index.json` 加 `"enableShareTimeline": true`，并实现 `onShareTimeline`。

## 5. 上传体验版与提交审核

1. 开发者工具右上角「上传」 → 填写版本号 + 项目备注
2. 进入 mp.weixin.qq.com → 版本管理 → 体验版：把上传的版本设为体验版，邀请测试人员（最多 90 个）扫码体验
3. 测试通过后：版本管理 → 体验版 → 提交审核 → 等待 1~3 个工作日
4. 审核通过：手动点「发布」，正式版生效

> 第一次提交容易因为「服务类目与功能不符」「未勾选隐私协议接口」「人格 / 测试类应用资质」被驳回。
> 测评类小程序通常需要在「开发管理 → 服务类目」里同时具备「文娱 / 影音」+「工具」两类，并在简介里强调「娱乐用途」。

## 6. 常见上线检查项

- [ ] `app.json` 中所有页面都存在对应文件，没有 404 路径
- [ ] `app.js` 的云环境 ID 是生产环境
- [ ] 所有 `console.log` 已清理（控制台报错会被审核员看到）
- [ ] 真机预览（iOS + 安卓 各一台）：
  - 名言不被截断
  - 名字英文 / 中文都完整
  - 维度卡颜色对
  - 详情页可滚动到底
- [ ] 体积小于 2MB（主包）
- [ ] 分享卡片标题、路径、缩略图正确
- [ ] 隐私协议、版权信息已添加到介绍页

## 7. 常见问题排查

**问：分享给朋友点不开**
小程序未发布或未提交审核时，分享只能在体验版 / 开发版生效。

**问：真机看不到云端数据**
检查 `app.js` 的 `env` 是否为生产云环境 ID；检查云开发控制台是否绑定了当前 AppID。

**问：英文字体不一致**
`Francois One` 在小程序里没有，会回退。要保证全设备一致，使用 `wx.loadFontFace` 加载 CDN 字体。

**问：审核被打回「测评结果误导用户」**
在 `pages/intro/index.wxml` 的「使用说明」卡片里已经写了「仅作娱乐与自我观察用途」，可以直接引用作为回复理由。

---

## 附：发布前一键过 checklist

```bash
# 1. 检查代码是否还有 TODO / 调试代码
git grep -n "TODO\|FIXME\|console.log" miniprogram

# 2. 体积速查
du -sh miniprogram/images

# 3. 用 PowerShell 也行
Get-ChildItem miniprogram\images -Recurse | Measure-Object -Property Length -Sum
```

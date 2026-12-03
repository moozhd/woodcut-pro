# WoodCut Pro 静态支持文档

App Store 名称：**WoodCut Pro: Cut List & Layout**。

本轮状态：内部复核通过，待用户验收；仅本地修改，没有发布或推送。

## 本地查看

直接用浏览器打开：

- [隐私政策](woodcut-pro-privacy.html)
- [技术支持](woodcut-pro-support.html)

页面顶部为放大的 WoodCut Pro 品牌字样与 Cut List & Layout 副标。语言选择使用原生下拉框；保留松柏绿、暖白背景和正文卡片样式。手机上品牌与选择框上下排列，避免语言按钮换行挤压布局。选择语言会更新页面标题、目录、导航和页面链接，并记住语言偏好；键盘可操作。无 JavaScript 时仍能阅读所有语言，并通过折叠语言目录跳转。

现有 English、简体中文、繁體中文、Deutsch、Français、Italiano；新增 Español (México)、Español (España)、日本語、한국어、Nederlands、Svenska、Português (Brasil)、Polski，共 14 种语言。

两个根页面均内含完整的 14 种语言。也可直接打开 `localizations/<语言代码>-privacy.html` 或 `localizations/<语言代码>-support.html`，语言代码为 `zh-Hans`、`zh-Hant`、`de`、`fr`、`it`、`es-MX`、`es-ES`、`ja`、`ko`、`nl`、`sv`、`pt-BR`、`pl`。原有德/法/意入口保留。支持 `?lang=es-MX` 等查询参数；地区代码大小写均可识别。

## 维护与验证

- `localizations/content/`：每种语言的完整正文源片段。
- `scripts/site.css`、`scripts/site.js`：共享视觉与语言交互源。
- `scripts/build_pages.py`：生成 28 份自包含 HTML，无第三方运行依赖。
- `scripts/check_pages.cjs`：Playwright 浏览器验证源；Playwright 与浏览器安装在仓库外。
- `review/`：实际浏览器检查结果和桌面/手机截图。

```sh
python3 scripts/build_pages.py
python3 scripts/build_pages.py --check
node --check scripts/site.js
# 如 Playwright 装在仓库外，设置 NODE_PATH；可通过 BROWSER_EXECUTABLE 指定已有 Chromium。
node scripts/check_pages.cjs
```

重新生成后再修改生成的 HTML 会被下一次生成覆盖，应优先编辑源片段。发布时保留两个根 HTML 及 `localizations/` 下的 26 个入口 HTML；它们不依赖 scripts 或 content 目录，也不会加载远程字体或第三方脚本。本轮未更改隐私政策实质、Free/Pro 范围、数据保存与购买语义；新增翻译以现有英文为基准，旧翻译正文保留。页面更新日期统一为 2026-12-03。

App 工程 `/Users/moozhd/Dev/woodworking-calculator` 的既有未提交修改未触碰。本静态站点入口为干净 `main` 分支；不改变分支，不 pull/fetch/push。

## 子 agent 来源

- `translate_asia`：新增日/韩全文；独立检查生成器、CSS、语言选择与链接。指出锚点切换后刷新可能回到旧语言，主 agent 已修正并纳入浏览器验证。
- `translate_iberian`：新增墨西哥/西班牙西语、巴西葡语全文；曾报告六片段完成。
- `translate_europe`：新增荷兰语、瑞典语、波兰语全文；后续内容独立复核记录见 `review/independent-review.md`。

原始完整性检查曾将旧德语支持正文与英文逐段计数比较失败：旧翻译本来存在分段差异，未据此删改旧正文。随后区分既有正文与新增翻译：28 源片段的章节/锚点/品牌/属性检查通过；16 新翻译的段落数及外部链接与英文一致。

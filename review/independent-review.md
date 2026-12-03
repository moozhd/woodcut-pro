# 2026-12-03 独立复核

状态：内部复核通过，待用户验收。仅静态页面本地变更，未发布。

来源：独立子 agent `translate_asia`（正文翻译与共享脚本只读检查）、`translate_europe`（欧洲正文翻译与西葡语/集成只读检查）。主 agent 整合和浏览器验证，未将静态分析冒称实际渲染。

`translate_asia` 检查了生成器、CSS、语言匹配、历史记录及 nested/file 链接；指出跨语言锚点切换后刷新可能因旧 query 回到先前语言。主 agent 在 hashchange 同步 query，浏览器实际跨语言锚点→刷新检查已通过。

`translate_europe` 复核 nl/sv/pl/es-MX/es-ES/pt-BR 共 12 篇，与英文逐节比较章节数、段落数、外部/mailto 链接及完整新名称，均一致，未发现遗漏事实。指出 es-MX 三处 `los configuración` 语法错误；主 agent 已统一修正为 `la configuración` 并重新生成页面。静态读脚本及 320/1440 排版规则无其他问题。

主 agent 对 28 源片段检查章节数量、唯一 ID、TOC 锚点、UI 属性与新全名；16 新片段段落总数和外部链接与英文一致。既有旧译文分段不完全相同，保留原正文。新增页面没有新增产品/付费/同步承诺；仅翻译既有事实。

实际 Chromium 149.0.7827.55 浏览器检查见 `browser-check.json`，截图见本目录 PNG。桌面/320px截图已由主 agent 打开实看。原生 select 支持键盘与关联 label；未声称通过真人屏幕阅读器审核，也未声称翻译经过专业母语人员认证。

验证命令（退出码均为 0）：

```sh
python3 scripts/build_pages.py
python3 scripts/build_pages.py --check
node --check scripts/site.js
node --check scripts/check_pages.cjs
NODE_PATH=/tmp/woodcut-site-preview/node_modules BROWSER_EXECUTABLE=/Users/moozhd/Library/Caches/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-mac-x64/chrome-headless-shell node scripts/check_pages.cjs
git diff --check
```

用例：14 语言 × 2 根页面 × 3 宽度选择；26 本地语言入口及跳转到相邻页面；地区语言自动匹配 8 例；历史前后、跨语言锚点刷新；无 JS 回退。共 141 个实际页面状态断言及 8 个浏览器地区匹配用例，页面 JS 异常 0。

用户验收：检查品牌字号、原色系风格、下拉框使用和新增译文观感。上线验证不属于本轮交付，未远端同步。

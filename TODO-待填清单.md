# 站长待确认与待填写

本清单不填写猜测数字。成果、范围、周期和能力结论请由站长核实后，在中英文页面同步更新。

## 项目成果 / 规模

每个案例的首页卡片、详情弹窗、独立详情页都显示同一待填写提示。填写时同时修改中文 `index.html`、英文 `en/index.html` 中对应 `data-result-key` 行，以及 `case-studies.js`、`case-studies.en.js` 中对应项目的 `resultScale` 字段（弹窗和独立详情页共用），再重新生成详情页。以下 7 项分别确认后填写：

- `telemarketing`：电销系统架构改造——成果与规模【待填写】。
- `messaging`：集团营销触达平台——成果与规模【待填写】。
- `customer-ai`：AI 客服与知识检索——成果与规模【待填写】；项目为 2026 年，具体起止月份【待填写】。中英文案例数据和首页卡片一并更新；重新生成并检查中英文 AI 客服分享图。
- `commerce`：餐饮订单与支付系统——成果与规模【待填写】。
- `dify`：Dify 运营自助答疑——成果与规模【待填写】。
- `aigc`：AIGC 内容生产工作流——成果与规模【待填写】。
- `quant`：量化策略研究与回测框架——成果与规模【待填写】。

## 统计与合作方式

- Cloudflare Web Analytics：在 Cloudflare 后台获取站点专属 token 后，替换所有源码中的 `YOUR_CLOUDFLARE_WEB_ANALYTICS_TOKEN` 并取消注释，再重新生成页面。当前脚本保持注释，统计未启用。位置：`index.html`、`en/index.html`、`resume.html`、`en/resume.html` 和 `scripts/build-seo.mjs`；`zh/index.html` 与案例页由生成器生成。
- 是否公开项目起价：由站长决定【待确认】；当前页面没有公开价格。

## 域名

当前继续使用 GitHub Pages 地址。以后若更换为自定义域名，检查并更新：`canonical`、`og:url`、`sitemap.xml`、`hreflang` 链接，以及 `seo.config.json`、`seo.en.config.json`、结构化数据、分享图与旧址规范地址；重新生成全部页面并验证。

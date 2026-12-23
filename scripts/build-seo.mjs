#!/usr/bin/env node
// Rebuild crawlable case pages from the same narratives used by the homepage.
// Run with: node scripts/build-seo.mjs (the current working directory is irrelevant).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const jsonLd = value => JSON.stringify(value, null, 2).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const cssVersions = new Map(['styles.css', 'seo-pages.css', 'bilingual.css', 'workbench.css'].map(file => {
  const asset = path.join(root, file);
  return [file, fs.existsSync(asset) ? `?v=${createHash('sha256').update(fs.readFileSync(asset)).digest('hex').slice(0, 12)}` : ''];
}));
const emailScriptVersion = `?v=${createHash('sha256').update(fs.readFileSync(path.join(root, 'email-protection.js'))).digest('hex').slice(0, 12)}`;
const languageScriptVersion = `?v=${createHash('sha256').update(fs.readFileSync(path.join(root, 'language-preference.js'))).digest('hex').slice(0, 12)}`;

function createLocale({ configFile, dataFile, base, english }) {
const config = JSON.parse(fs.readFileSync(path.join(root, configFile), 'utf8'));
const sandbox = { window: Object.create(null) };
vm.runInNewContext(fs.readFileSync(path.join(root, dataFile), 'utf8'), sandbox, {
  filename: dataFile,
  timeout: 1000,
  contextCodeGeneration: { strings: false, wasm: false }
});
const caseStudies = sandbox.window.PORTFOLIO_CASE_STUDIES;

function requireText(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${label} must be nonempty text`);
  return value;
}

function requireArray(value, label) {
  if (!Array.isArray(value) || value.length === 0) throw new Error(`${label} must be a nonempty array`);
  return value;
}

function requireAssetPath(value, label) {
  requireText(value, label);
  if (!/^[A-Za-z0-9_./-]+$/.test(value) || value.startsWith('/') || value.split('/').some(segment => segment === '..' || !segment)) {
    throw new Error(`${label} must be a relative asset path within the site`);
  }
}

for (const field of ['siteUrl', 'name', 'github', 'siteName', 'language', 'ogImage']) {
  requireText(config[field], `${configFile}: ${field}`);
}
const siteUrl = new URL(config.siteUrl);
if (!['https:', 'http:'].includes(siteUrl.protocol) || siteUrl.search || siteUrl.hash || siteUrl.username || siteUrl.password) {
  throw new Error('siteUrl must be an absolute HTTP(S) base URL without credentials, query, or fragment');
}
if (!siteUrl.pathname.endsWith('/')) throw new Error('siteUrl must end in /');
if (!/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(config.language)) throw new Error('language must be a language tag');
requireAssetPath(config.ogImage, 'ogImage');
if (!caseStudies || typeof caseStudies !== 'object' || Array.isArray(caseStudies)) throw new Error(`${dataFile} must define window.PORTFOLIO_CASE_STUDIES`);
if (!config.cases || typeof config.cases !== 'object' || Array.isArray(config.cases)) throw new Error(`${configFile} must define cases`);

const caseOrder = ['telemarketing', 'messaging', 'scrm', 'customer-ai', 'commerce', 'finance', 'dify', 'agents', 'security', 'aigc'];
const keys = Object.keys(caseStudies).sort((a, b) => caseOrder.indexOf(a) - caseOrder.indexOf(b));
if (keys.length !== caseOrder.length || keys.some(key => !caseOrder.includes(key))) throw new Error('Case data must match the editorial order');
if (Object.keys(config.cases).length !== keys.length || keys.some(key => !Object.hasOwn(config.cases, key))) {
  throw new Error(`${configFile} cases must match ${dataFile} exactly`);
}

const slugs = new Set();
const titles = new Set();
const descriptions = new Set();
const cases = keys.map((key, index) => {
  const data = caseStudies[key];
  const seo = config.cases[key];
  for (const field of ['slug', 'title', 'description']) requireText(seo?.[field], `${key}: ${field}`);
  if (seo.image !== undefined) requireAssetPath(seo.image, `${key}: image`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(seo.slug) || slugs.has(seo.slug)) throw new Error(`${key}: slug must be unique and use lowercase words separated by hyphens`);
  if (titles.has(seo.title) || descriptions.has(seo.description)) throw new Error(`${key}: title and description must be unique`);
  slugs.add(seo.slug);
  titles.add(seo.title);
  descriptions.add(seo.description);
  for (const field of ['title', 'meta', 'thesis', 'responsibility']) requireText(data[field], `${key}: ${field}`);
  if (data.responsibilityLabel !== undefined) requireText(data.responsibilityLabel, `${key}: responsibilityLabel`);
  if (data.stage !== undefined) requireText(data.stage, `${key}: stage`);
  for (const [i, step] of requireArray(data.flow, `${key}: flow`).entries()) {
    requireText(step.name, `${key}: flow[${i}].name`);
    requireText(step.detail, `${key}: flow[${i}].detail`);
  }
  if (key === 'scrm') {
    for (const field of ['context', 'outcome']) requireText(data[field], key + ': ' + field);
    for (const item of requireArray(data.decisions, key + ': decisions')) {
      for (const field of ['title', 'problem', 'choice']) requireText(item[field], key + ': ' + field);
    }
  } else {
    for (const section of requireArray(data.sections, key + ': sections')) {
      requireText(section.heading, key + ': section heading');
      requireText(section.body, key + ': section body');
    }
  }
  requireArray(data.tags, key + ': tags').forEach(tag => requireText(tag, key + ': tag'));
  return { key, index, data, seo, route: `${base}projects/${seo.slug}/` };
});

const absolute = route => new URL(route, siteUrl).href;
const homeRoute = english ? base : 'zh/';
const versionedImage = imagePath => {
  const url = new URL(imagePath, siteUrl);
  url.searchParams.set('v', createHash('sha256').update(fs.readFileSync(path.join(root, imagePath))).digest('hex').slice(0, 12));
  return url.href;
};
const imageUrl = versionedImage(config.ogImage);
const person = { '@type': 'Person', '@id': absolute('#person'), name: config.name, url: absolute(homeRoute) };
const imageObject = imagePath => ({ '@type': 'ImageObject', url: versionedImage(imagePath), width: 1200, height: 630 });
const image = imageObject(config.ogImage);
const label = (zh, en) => english ? en : zh;
const hubRoute = `${base}projects/`;
const hubTitle = label(`项目案例与技术实践 | ${config.name}`, `Projects and Engineering Details | ${config.name}`);
const hubDescription = label(`${config.name}的项目案例与技术实践：合同收款、餐饮订单与支付、电销架构、营销触达、企微 SCRM、AI 客服、Dify 运营问答、多智能体研发、Web 安全以及 AIGC 工作流。介绍问题背景、技术选择、具体实现与职责。`, `Ten case studies in Java architecture, receivables, billing, WeCom SCRM, multi-agent engineering, web security and AI workflows, covering technologies, design decisions, implementation and responsibilities.`);
const localizedRoutes = route => {
  const suffix = route.slice(base.length);
  return { zh: suffix, en: `en/${suffix}` };
};
const relativeRoute = (from, to) => `${path.posix.relative(from, to) || '.'}/`;
const assetPrefix = route => '../'.repeat(route.split('/').filter(Boolean).length);

function breadcrumbs(route, title) {
  const entries = [{ name: label('首页', 'Home'), route: homeRoute }, { name: label('项目案例', 'Projects'), route: hubRoute }];
  if (route !== hubRoute) entries.push({ name: title, route });
  return {
    '@type': 'BreadcrumbList',
    '@id': `${absolute(route)}#breadcrumbs`,
    itemListElement: entries.map((entry, index) => ({ '@type': 'ListItem', position: index + 1, name: entry.name, item: absolute(entry.route) }))
  };
}

function head({ title, description, route, prefix, type, schema, shareImage = imageUrl, shareImageAlt = config.siteName }) {
  const alternates = localizedRoutes(route);
  return `<!doctype html>
<html lang="${escapeHtml(config.language)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#ffffff">
  <!-- Cloudflare Web Analytics -->
  <script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "3e23a12e3d4c471d839a65e62f6dac20"}'></script>
  <!-- End Cloudflare Web Analytics -->
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="${escapeHtml(absolute(route))}">
  <link rel="alternate" hreflang="zh-CN" href="${escapeHtml(absolute(alternates.zh))}">
  <link rel="alternate" hreflang="en" href="${escapeHtml(absolute(alternates.en))}">
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(absolute(alternates.zh))}">
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="${escapeHtml(config.siteName)}">
  <meta property="og:locale" content="${english ? 'en_US' : escapeHtml(config.language.replaceAll('-', '_'))}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(absolute(route))}">
  <meta property="og:image" content="${escapeHtml(shareImage)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(shareImageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(shareImage)}">
  <meta name="twitter:image:alt" content="${escapeHtml(shareImageAlt)}">
  <link rel="icon" type="image/svg+xml" href="${prefix}assets/favicon.svg">
  <link rel="stylesheet" href="${prefix}styles.css${cssVersions.get('styles.css')}">
  <link rel="stylesheet" href="${prefix}seo-pages.css${cssVersions.get('seo-pages.css')}">
  <link rel="stylesheet" href="${prefix}bilingual.css${cssVersions.get('bilingual.css')}">
  <link rel="stylesheet" href="${prefix}workbench.css${cssVersions.get('workbench.css')}">
  <script src="${prefix}language-preference.js${languageScriptVersion}" defer></script>
  <script src="${prefix}email-protection.js${emailScriptVersion}" defer></script>
  <script type="application/ld+json">${jsonLd({ '@context': 'https://schema.org', '@graph': schema })}</script>
</head>`;
}

function siteHeader(homeHref, route) {
  const alternates = localizedRoutes(route);
  return `<a class="skip-link" href="#main">${label('跳到主要内容', 'Skip to main content')}</a>
  <header class="seo-header">
    <a class="seo-brand" href="${homeHref}" aria-label="${escapeHtml(label(`${config.name}，返回首页`, `${config.name}, home`))}"><span aria-hidden="true">w.</span><span>${escapeHtml(config.name)}</span></a>
    <nav aria-label="${label('主导航', 'Main navigation')}"><a class="quick-resume" href="${homeHref}${english ? 'resume.html' : '../resume.html'}">${label('简历', 'Résumé')}</a><span class="language-switch" role="group" aria-label="${label('选择语言', 'Language')}"><a href="${relativeRoute(route, alternates.zh)}" lang="zh-CN" hreflang="zh-CN"${english ? '' : ' aria-current="page"'}>中文</a><a href="${relativeRoute(route, alternates.en)}" lang="en" hreflang="en"${english ? ' aria-current="page"' : ''}>EN</a></span><a class="button button-primary" href="${homeHref}#contact">${label('联系我', 'Contact')}</a></nav>
  </header>`;
}

function contactAndFooter(homeHref) {
  const resumeHref = homeHref + (english ? 'resume.html' : '../resume.html');
  return `<nav class="case-next" aria-label="${label('联系与简历','Contact and résumé')}">
      <a href="${resumeHref}">${label('查看简历','View résumé')} →</a>
      <a href="${homeHref}#contact">${label('联系我','Contact me')} →</a></nav>
  </main>
  <footer class="seo-footer"><span>${escapeHtml(config.name)} · ${label('架构与工程', 'Architecture &amp; Engineering')}</span><nav aria-label="${label('页脚导航', 'Footer navigation')}"><a href="${homeHref}">${label('返回作品集', 'Back to portfolio')}</a><a href="${homeHref}${english ? 'resume.html' : '../resume.html'}">${label('查看简历', 'Résumé')}</a><a href="${homeHref}#contact" data-email-action="reveal">${label('点击查看邮箱', 'Click to show email')}</a></nav></footer>
</body>
</html>
`;
}

function tags(values) {
  return `<ul class="seo-tags" aria-label="${label('技术与主题', 'Technologies and topics')}">${values.map(value => `<li>${escapeHtml(value)}</li>`).join('')}</ul>`;
}

function resultScaleMarkup(entry) {
  const value = entry.data.resultScale;
  if (!value || /【待填写】|\[TO BE CONFIRMED\]/.test(value)) return '';
  return `<p class="project-result is-confirmed" data-result-key="${escapeHtml(entry.key)}"><strong>${label('成果 / 规模：', 'Results / scale:')}</strong> <span>${escapeHtml(value)}</span></p>`;
}

function renderBenchmark(prefix) {
  const report = JSON.parse(fs.readFileSync(path.join(root, 'assets/agent-evaluation.json'), 'utf8'));
  const labels = [
    label('仅当前规则', 'Current only'),
    label('完整历史', 'Full history'),
    label('Wiki 与原件', 'Wiki + sources'),
    label('按顺序取前四条', 'First four notes'),
    label('按 Wiki 链接取原件', 'Wiki links'),
    label('自动词项检索', 'Lexical search')
  ];
  return `<section class="seo-section" id="evaluation">
        <h2>${label('6 种上下文的对照结果','Comparing six context strategies')}</h2>
        <p>${label('我用 GPT-6.3 Astra 跑了六个模拟场景，涉及触达、退款、权限、派单、结算和预约。每组调用 6 次，每次 4 项判断，共 24 项。允许和拒绝都要附正确的生效条款，资料不足时应转人工。','I tested GPT-6.3 Astra on six simulated scenarios covering messaging, refunds, access, dispatch, settlement and booking. Each group covered 24 decisions across six calls, four per call. Approvals and denials required the current source ID. Missing evidence required human review.')}</p>
        <table style="width:100%;text-align:left;font-size:clamp(12px,1.9vw,15px);border-spacing:0 12px;font-variant-numeric:tabular-nums">
          <thead><tr><th>${label('上下文','Context')}</th><th>${label('全对项','Exact')}</th><th>${label('中位耗时','Median')}</th><th>${label('折算费用','Est. USD')}</th></tr></thead>
          <tbody>${report.rows.map((r,i)=>`<tr><th scope="row" style="width:41%;padding-right:8px;font-weight:500">${r.arm} · ${labels[i]}<span style="display:block;background:#e8edf3;height:4px;margin-top:5px"><span style="display:block;background:#1768ba;height:100%;width:${r.exact / report.decisionsPerArm * 100}%"></span></span></th><td>${r.exact}/24</td><td>${(r.median_ms/1000).toFixed(2)} s</td><td>$${(r.usd_e7/1e7).toFixed(3)}</td></tr>`).join('')}</tbody>
        </table>
        <p>${label('A–C 对比材料完整性。D、E、F 使用同一档案，每次最多 4 条、120 个字符。E 按预设索引取 2 条。费用为各组 6 次调用的合计估算，耗时含 CLI 启动。','A–C vary the evidence supplied. D, E and F share the same archive and a cap of four notes and 120 characters. E selects two notes via preset links. Costs cover all six calls per group. Timings include CLI startup.')}</p>
        <p><a href="${prefix}assets/agent-evaluation.json">${label('查看分组统计 JSON','Group statistics (JSON)')}</a> · <a href="${report.source}">${label('API 价格依据','API pricing')}</a></p>
      </section>`;
}

function renderFlow(data) {
  return `<ol class="seo-case-flow">${data.flow.map((step, stepIndex) => `<li><b>${String(stepIndex + 1).padStart(2, '0')} / ${escapeHtml(step.name)}</b><span>${escapeHtml(step.detail)}</span></li>`).join('')}</ol>`;
}

function renderScrmDetails(data) {
  return `<section class="seo-section" aria-labelledby="context-title"><h2 id="context-title">${label('消息与业务系统怎样衔接', 'Messaging and business integrations')}</h2><p>${escapeHtml(data.context)}</p></section>
      <section class="seo-section" aria-labelledby="flow-title">
        <h2 id="flow-title">${label('一条消息怎样发出去', 'Sending a message')}</h2>

        ${renderFlow(data)}
      </section>
      <section class="seo-section" aria-labelledby="decisions-title">
        <h2 id="decisions-title">${label('服务端的两个设计', 'Two backend decisions')}</h2>
        <div class="seo-decision-grid">${data.decisions.map((decision, decisionIndex) => `
          <article class="seo-decision"><span>${String(decisionIndex + 1).padStart(2, '0')}</span><h3>${escapeHtml(decision.title)}</h3><p>${escapeHtml(decision.problem)}</p><p>${escapeHtml(decision.choice)}</p></article>`).join('')}
        </div>
      </section>
      <section class="seo-section seo-value" aria-labelledby="value-title"><h2 id="value-title">${label('客户运营与权益', 'Customer operations and rewards')}</h2><p>${escapeHtml(data.outcome)}</p></section>`;
}

function renderCase(entry) {
  const { data, seo, route, index } = entry;
  const prefix = assetPrefix(route);
  const homeHref = relativeRoute(route, homeRoute);
  const related = [1, 2, 3].map(offset => cases[(index + offset) % cases.length]);
  const schema = [{
    '@type': 'Article', '@id': `${absolute(route)}#article`, headline: data.title, description: seo.description,
    inLanguage: config.language, ...(seo.image ? { image: imageObject(seo.image) } : {}), author: person, publisher: person,
    mainEntityOfPage: { '@type': 'WebPage', '@id': absolute(route) },
    url: absolute(route)
  }, breadcrumbs(route, data.title)];
  return `${head({ title: seo.title, description: seo.description, route, prefix, type: 'article', schema, shareImage: versionedImage(seo.image || config.ogImage), shareImageAlt: seo.image ? data.title : config.siteName })}
<body class="seo-page">
  ${siteHeader(homeHref, route)}
  <main id="main" class="seo-main">
    <nav class="seo-breadcrumbs" aria-label="${label('面包屑导航', 'Breadcrumbs')}"><a href="${homeHref}">${label('首页', 'Home')}</a><span aria-hidden="true">/</span><a href="../">${label('项目案例', 'Projects')}</a><span aria-hidden="true">/</span><span aria-current="page">${escapeHtml(data.title)}</span></nav>
    <article class="seo-article" data-case="${entry.key}">
      <header class="seo-lede">

        <h1>${entry.key === 'scrm' ? data.title.split(english ? ' | ' : '｜').map(part => '<span class="case-name-part">'+escapeHtml(part)+'</span>').join(' ') : escapeHtml(data.title)}</h1>
        <p class="seo-thesis" id="role-title">${escapeHtml(data.responsibility)}</p>
        <p class="seo-meta">${escapeHtml(data.meta)}</p>
        ${resultScaleMarkup(entry)}
      </header>
      ${entry.key === 'agents' ? `<section class="seo-section"><h2>${label('从需求到验收', 'From request to sign-off')}</h2>${renderFlow(data)}</section>` : ''}${data.sections ? data.sections.map(section => `
        <section class="seo-section"><h2>${escapeHtml(section.heading)}</h2><p>${escapeHtml(section.body)}</p></section>`).join('') : renderScrmDetails(data)}


      ${entry.key === 'telemarketing' ? `<section class="seo-section" id="queue-example"><h2>${label('本地示例：队列满了会怎样？','Local example: what happens when the queue fills?')}</h2>
        <p>${label('我单独写了一个 JDK 21 示例，把线程池缩到两个线程，队列只放一项。前两个查询占满线程，第三个排队，第四个由提交请求的线程执行。让第三个查询抛出异常后，另外三个仍返回了结果。','I wrote a standalone JDK 21 example with two workers and a single queue slot. The first two lookups occupy the workers. The third queues, so the submitting thread runs the fourth. When the third lookup fails, the other three still return results.')}</p>
        <p>${label('评审这段代码时，我会问：提交任务的是接口线程吗？如果是，下游变慢就可能拖慢整个请求。复测时我会分别模拟查询失败和队列满载，检查页面保留了哪些字段、哪个线程执行了任务，再核对调用方能接受的等待时间。','In a review I would ask whether an HTTP request thread submits the work. If it does, a slow dependency can tie up that thread. I would test failed lookups and a full queue separately, check which fields remain available and which thread runs the task, then compare the wait with the caller’s time budget.')}</p>
        <p><a href="${prefix}examples/TagLookupDemo.java" download>${label('下载示例源码','Download source')} ↓</a> · <code>java TagLookupDemo.java</code></p></section>` : ''}${entry.key === 'finance' ? `<section class="seo-section"><h2>${label('试一笔重复回调','Replay a callback locally')}</h2>
        <p>${label('用 JDK 21 运行独立示例，观察同一笔流水重传、金额冲突和不同商户使用相同流水号时的处理结果。','Run this standalone JDK 21 sample to check duplicate callbacks, conflicting amounts and the same reference at two merchants.')}</p>
        <p><a href="${prefix}examples/ReceiptDemo.java" download>${label('下载 Java 示例','Download Java example')} ↓</a> · <a href="${prefix}examples/receipt_replay.py" download>${label('双进程数据库重放','Two-process replay')} ↓</a> · <a href="${prefix}examples/receipt-${english?'en':'zh'}.md" download>${label('查看复测步骤','Download test steps')} ↓</a></p></section>` : ''}${entry.key === 'agents' ? renderBenchmark(prefix) : ''}
      ${data.stage ? `<section class="seo-section seo-stage" aria-labelledby="stage-title"><h2 id="stage-title">${label('当前阶段', 'Current stage')}</h2><p>${escapeHtml(data.stage)}</p></section>` : ''}
      ${entry.key === 'security' ? '' : `<section class="seo-section" aria-labelledby="tags-title"><h2 id="tags-title">${label('技术与主题', 'Technologies and topics')}</h2>${tags(data.tags)}</section>`}
    </article>
    <nav class="seo-related" aria-labelledby="related-title"><h2 id="related-title">${label('继续看其他案例', 'Explore more projects')}</h2><div class="seo-related-grid">${related.map(other => `<a href="../${escapeHtml(other.seo.slug)}/"><strong>${escapeHtml(other.data.title)}</strong><span>${escapeHtml(other.data.thesis)}</span></a>`).join('')}</div><a href="../">${label('查看全部项目案例 ↗', 'View all projects ↗')}</a></nav>
    ${contactAndFooter(homeHref)}`;
}

function renderHub() {
  const route = hubRoute;
  const prefix = assetPrefix(route);
  const homeHref = relativeRoute(route, homeRoute);
  const schema = [{
    '@type': 'CollectionPage', '@id': absolute(route), name: hubTitle, description: hubDescription,
    inLanguage: config.language, url: absolute(route), image, author: person, publisher: person,
    mainEntity: { '@id': `${absolute(route)}#cases` }
  }, {
    '@type': 'ItemList', '@id': `${absolute(route)}#cases`, numberOfItems: cases.length,
    itemListElement: cases.map((entry, index) => ({ '@type': 'ListItem', position: index + 1, name: entry.data.title, url: absolute(entry.route) }))
  }, breadcrumbs(route, label('项目案例', 'Projects'))];
  return `${head({ title: hubTitle, description: hubDescription, route, prefix, type: 'website', schema })}
<body class="seo-page">
  ${siteHeader(homeHref, route)}
  <main id="main" class="seo-main">
    <nav class="seo-breadcrumbs" aria-label="${label('面包屑导航', 'Breadcrumbs')}"><a href="${homeHref}">${label('首页', 'Home')}</a><span aria-hidden="true">/</span><span aria-current="page">${label('项目案例', 'Projects')}</span></nav>
    <header class="hub-title"><h1>${label('项目案例', 'Projects')}</h1></header>
    ${[[label('业务系统','Business systems'),cases.filter(entry=>!['agents','security','aigc'].includes(entry.key))],[label('个人技术实践','Personal engineering work'),cases.filter(entry=>['agents','security','aigc'].includes(entry.key))]].map(([heading,entries])=>`
      <section class="case-group"><h2>${heading}</h2><div class="hub-index">${entries.map(({data,seo})=>`
        <article><a href="./${escapeHtml(seo.slug)}/"><h3>${escapeHtml(data.title)}</h3><span aria-hidden="true">↗</span></a>
        <p class="hub-role">${escapeHtml(data.meta.split(' · ').slice(0,2).join(' · '))}</p><p>${escapeHtml(data.resultScale || data.thesis)}</p></article>`).join('')}</div></section>`).join('')}
    ${contactAndFooter(homeHref)}`;
}

return { config, cases, base, homeRoute, absolute, renderHub, renderCase };
}

// Validate both languages and render every page before writing any output.
// No timestamps or filesystem metadata are emitted, so unchanged sources produce identical files.
const locales = [
  createLocale({ configFile: 'seo.config.json', dataFile: 'case-studies.js', base: '', english: false }),
  createLocale({ configFile: 'seo.en.config.json', dataFile: 'case-studies.en.js', base: 'en/', english: true })
];
const [zh, en] = locales;
if (zh.config.language !== 'zh-CN' || en.config.language !== 'en') throw new Error('Expected zh-CN and en language configs');
if (zh.config.siteUrl !== en.config.siteUrl) throw new Error('Both languages must share the same canonical siteUrl');
for (const entry of zh.cases) {
  const counterpart = en.cases.find(candidate => candidate.key === entry.key);
  if (!counterpart || counterpart.seo.slug !== entry.seo.slug) throw new Error(`${entry.key}: both languages must use the same case key and slug`);
}
const outputs = new Map();
// Keep the Chinese entry and its fixed language URL from one authoring source.
const neutralHome = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const fixedChineseHome = neutralHome
  .replace(/\b(href|src|srcset)="\.\//g, '$1="../')
  .replace(/(<script src="\.\.\/language-preference\.js[^\"]*")>/, '$1 defer>');
outputs.set('zh/index.html', fixedChineseHome);
const canonicalRoutes = [];
for (const locale of locales) {
  outputs.set(`${locale.base}projects/index.html`, locale.renderHub());
  for (const entry of locale.cases) outputs.set(`${entry.route}index.html`, locale.renderCase(entry));
  canonicalRoutes.push(locale.homeRoute, `${locale.base}resume.html`, `${locale.base}projects/`, ...locale.cases.map(entry => entry.route));
}
outputs.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${canonicalRoutes.map(route => `  <url><loc>${escapeHtml(zh.absolute(route))}</loc></url>`).join('\n')}
</urlset>
`);
outputs.set('robots.txt', `User-agent: *
Allow: /

Sitemap: ${zh.absolute('sitemap.xml')}
`);

for (const [relativePath, content] of outputs) {
  const target = path.join(root, relativePath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content.replace(/[\t ]+$/gm, ''), 'utf8');
}
console.log(`Generated ${locales.reduce((count, locale) => count + locale.cases.length + 1, 0)} project pages, sitemap.xml (${canonicalRoutes.length} URLs), and robots.txt.`);

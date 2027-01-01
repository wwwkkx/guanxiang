<div align="center">

<img src="web/dist/icon-192.png" width="88" alt="观象">

# 观象 · Guanxiang

**时空命理研判 —— 先校正出生时空，再看五行如何真正发生关系**
**A spacetime-aware BaZi (Four Pillars) reading app — calibrate the birth moment first, then read the chart**

[在线体验 / Live site](https://lookelephant.site) · [中文](#中文) · [English](#english)

![License](https://img.shields.io/badge/license-Apache--2.0-blue) ![Node](https://img.shields.io/badge/node-%E2%89%A522.5-339933) ![Dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)

</div>

> **口述校讀室 · Field notes preview**　[下載開發分支 ZIP](https://github.com/wwwkkx/guanxiang/archive/refs/heads/feature/fieldnotes-agent.zip) 後完整解壓，開啟最外層的 `START.html`。可試粵語教學追問、核稿及用途限制。只用虛構片段。 [方法與測試](tools/fieldnotes/README.md)
>
> Unzip the development branch and open `START.html` for two offline exercises. No account, API key, or personal examples needed.

---

## 中文

### 这是什么

观象是一个“讲证据、不下断语”的八字命理网站。它先把钟表时间按出生地经度和均时差校正为**真太阳时**，结合**节气月令**与**出生地历史气候**排出四柱，再用两种方式呈现：

- **白话速览**：给第一次接触命理的人——性格画像、闪光点与卡点、生活场景、五行底色、当前阶段关键词、可分享的图片。
- **专业解读**：给懂行的人——四柱与藏干、十神格局、生辰历、大运 → 流年 → 流月 → 流日 → 流时、时空校正、推演溯源，每一步的规则和公式都公开。

三个“不做”：**不打人生分数、不说宿命断语、不把传统结构当成现实结论。** 全部内容仅供传统文化研究与娱乐参考。

### 功能一览

| 模块 | 说明 |
|---|---|
| [口述校读室](tools/fieldnotes/README.md) | 在开发站打开 `/field.html`，用虚构片段练习田野追问、保留异说和限定备课用途。可打包为单文件，浏览器本地运行。 |
| 排盘输入 | 公历日期时间整段粘贴、城市搜索（Open-Meteo，港澳台层级处理）、手动经纬度 + IANA 时区、寒暖记忆修正、历史夏令时处理 |
| 时空校正 | 经度校正 + 均时差 → 真太阳时；晚子时换日口径可选 |
| 格局判定 | `GX-pattern-3.0`：月令本气定本格，余气透干另列“变化”，配合成立 / 受阻逐项审查 |
| 五行与十神 | 月令、地支、藏干加权的五行占比；同口径十神占比；取用观察方向（明确不等于已定喜用神） |
| 大运流年 | 五行流转图、五层时间对照、十年大运与逐年流年卡 |
| 神煞 | 19 项已实现查法，只标注实际命中的柱位，不单独断吉凶 |
| 概念小课堂 | 十神 / 神煞 / 格局独立成页，可搜索、可分享，不收集任何个人资料 |
| 账号（可选） | 邮箱注册、生辰档案、加密的现实观察簿、数据导出与注销 |
| AI 解读（可选，默认关闭） | 支持 OpenAI / Anthropic / Gemini / DeepSeek / 通义千问 / xAI / 兼容接口，结构化输出与限流 |
| 分享 | 本机生成 PNG（简洁卡 / 完整生辰历），默认不含称呼、生日与地点 |
| 界面 | 昼 / 夜主题、手机适配、键盘可达、可添加到主屏 |

### 快速开始

只需要 **Node.js 22.5 或更高版本**，没有任何第三方运行时依赖（数据库使用 Node 内置 SQLite）。

```bash
git clone https://github.com/wwwkkx/guanxiang.git
cd guanxiang/server
cp .env.example .env          # 把 ADMIN_TOKEN 改成至少 32 位的随机字符串
node src/server.mjs
```

打开 <http://127.0.0.1:8787>，管理后台在 <http://127.0.0.1:8787/admin>。Windows 用户也可以双击根目录的 `打开观象.cmd`，用 `停止后台.cmd` 停止。

> 本地开发时可在 `.env` 中设置 `EMAIL_VERIFICATION_REQUIRED=false`，注册后无需邮件验证即可登录。

### 关于文案库

线上网站使用的十神、神煞、格局等解读原稿**不随本仓库开源**。`server/content/editorial-copy.json` 是一个**结构占位文件**：保留全部模块、条目名和字段，正文统一替换为示例文字，所以网站可以完整运行，但相关段落会显示“示例文案”。

如果你要接入自己的文案：

1. 按占位文件中的模块与字段编写内容（或准备 Word 原稿后运行 `GX_COPY_ROOT=你的文稿目录 python tools/import_editorial_copy.py`）。
2. 运行 `node tools/build-editorial-loader.mjs` 重新生成前端的文案目录。

### 目录结构

```
web/dist/        前端（原生 HTML / CSS / JS，无构建步骤）
  gx-design.css    统一设计规范层（颜色、字体、组件）
  lunar.js         历法库 lunar-javascript（MIT）
server/
  src/             后端：原生 http + node:sqlite，账号、档案、观察簿、文案分发、AI
  content/         文案库（开源版为占位文件）
  public/          管理后台页面
  *-check.mjs      自动化检查
tools/           文案导入与前端目录构建脚本
deploy/          生产部署示例：Caddy、systemd、环境变量模板、COS 备份
docs/            设计规范、格局判定说明、理论依据、功能说明
```

### 测试

```bash
cd server
npm test        # 运行 10 组隔离检查：排盘、格局、账号、档案、观察簿、安全、AI 契约等
```

全部检查使用临时数据库，不发送邮件、不调用付费 AI。`motion-check.mjs`、`pattern-browser-check.mjs` 需要另外安装 Playwright。

### 部署

`deploy/` 中提供了一套经过实际使用的示例：Caddy 反向代理与 HTTPS、systemd 服务、`production.env.template`（运行 `node deploy/init-production-env.mjs` 生成带随机密钥的配置）以及数据库每日备份到腾讯云 COS 的脚本。生产模式会在启动时检查运营者信息、联系邮箱、发信配置和加密密钥，缺失则拒绝启动。公开上线前请阅读 `docs/上线前法务与数据处理核对清单.md`。

### 隐私设计

- 排盘在浏览器本机计算，不自动保存到服务器。
- 城市搜索只发送地名；历史气候查询需用户勾选同意。
- 密码 scrypt 加盐哈希，会话只存令牌哈希；观察簿 AES-GCM 加密存储。
- 用户可导出全部个人数据并注销账号。

### 致谢

- 农历、节气与干支算法：[lunar-javascript](https://github.com/6tail/lunar-javascript)（MIT）
- 地点与历史气候：[Open-Meteo](https://open-meteo.com/)
- 均时差近似：NOAA 太阳位置计算方法

### 许可证

[Apache License 2.0](LICENSE)。第三方组件按其各自许可证，见 [NOTICE](NOTICE)。

---

## English

### What it is

Guanxiang (观象, "observing the signs") is a BaZi / Four Pillars of Destiny web app built around one idea: **evidence over verdicts**. It first converts the clock time of birth into **apparent solar time** (longitude correction + equation of time), uses **solar-term months** and the **historical climate of the birthplace**, and only then lays out the four pillars. Results come in two layers:

- **Plain reading** for newcomers — a personality sketch, strengths and friction points, everyday scenarios, the five-element balance, keywords for the current period, and a shareable image.
- **Professional reading** for practitioners — pillars and hidden stems, Ten Gods and chart structure, a full birth calendar, decade → year → month → day → hour cycles, the time-correction steps, and the rules behind every conclusion.

It deliberately **does not score lives, issue fatalistic predictions, or present traditional structures as real-world facts**. Everything is offered for cultural study and entertainment only.

### Features

| Area | Details |
|---|---|
| [Oral teaching field notes](tools/fieldnotes/README.md) | Visit `/field.html` in this build. Practice interviewing with fictional dialogue, contrast two examples and review permission to prepare a lesson. Runs locally in the browser. |
| Birth input | Paste-friendly date/time, city search (Open-Meteo, with region-aware handling for Hong Kong, Macau and Taiwan), manual lat/lon + IANA time zone, optional climate memory, historical DST handling |
| Time correction | Longitude correction + equation of time → apparent solar time; configurable late-Zi day boundary |
| Chart structure | `GX-pattern-3.0`: the month's main qi defines the structure, transparent residual qi is shown separately, and supporting/blocking conditions are audited one by one |
| Elements & Ten Gods | Weighted element shares (month command, branches, hidden stems), Ten-God shares on the same basis, and an "observation direction" that is explicitly *not* a final useful-god verdict |
| Cycles | Element-flow diagram, five-layer time table, decade and annual cards |
| Auxiliary stars | 19 implemented lookups, shown only where they actually occur, never as standalone good/bad omens |
| Concept library | Standalone, searchable, shareable pages for Ten Gods, stars and structures; collects no personal data |
| Accounts (optional) | Email sign-up, saved birth profiles, an encrypted life journal, data export and account deletion |
| AI reading (optional, off by default) | OpenAI / Anthropic / Gemini / DeepSeek / Qwen / xAI / OpenAI-compatible endpoints, structured output and rate limits |
| Sharing | PNG cards generated locally in the browser; name, birth date and place are excluded by default |
| UI | Light/dark themes, mobile layouts, keyboard access, installable to the home screen |

### Quick start

Requires **Node.js 22.5+** and nothing else — there are no runtime dependencies (the database is Node's built-in SQLite).

```bash
git clone https://github.com/wwwkkx/guanxiang.git
cd guanxiang/server
cp .env.example .env          # set ADMIN_TOKEN to a random string of 32+ characters
node src/server.mjs
```

Open <http://127.0.0.1:8787>; the admin console is at <http://127.0.0.1:8787/admin>. On Windows you can also double-click `打开观象.cmd` (start) and `停止后台.cmd` (stop).

> For local development set `EMAIL_VERIFICATION_REQUIRED=false` in `.env` to sign in without email verification.

### About the editorial copy

The original interpretation texts used on the live site are **not part of this repository**. `server/content/editorial-copy.json` is a **structural placeholder**: every module, entry name and field is kept, but all prose is replaced with sample text. The app runs end to end; the affected paragraphs simply show placeholder copy.

To plug in your own copy:

1. Fill in the same modules and fields (or prepare Word sources and run `GX_COPY_ROOT=/path/to/sources python tools/import_editorial_copy.py`).
2. Run `node tools/build-editorial-loader.mjs` to regenerate the front-end catalogue.

### Repository layout

```
web/dist/        front end (vanilla HTML / CSS / JS, no build step)
  gx-design.css    design system layer (tokens and components)
  lunar.js         lunar-javascript calendar library (MIT)
server/
  src/             back end: node:http + node:sqlite — accounts, profiles, journal, copy delivery, AI
  content/         editorial copy (placeholder in this repository)
  public/          admin console
  *-check.mjs      automated checks
tools/           copy import and catalogue build scripts
deploy/          production examples: Caddy, systemd, env template, COS backups
docs/            design system, structure rules, sources, feature notes (Chinese)
```

### Tests

```bash
cd server
npm test        # 10 isolated suites: calendar, structures, accounts, profiles, journal, security, AI contract…
```

All suites use a temporary database and never send email or call paid AI APIs. `motion-check.mjs` and `pattern-browser-check.mjs` additionally require Playwright.

### Deployment

`deploy/` contains a production-tested setup: Caddy reverse proxy with HTTPS, systemd units, `production.env.template` (run `node deploy/init-production-env.mjs` to generate a config with random secrets) and a daily database backup to Tencent Cloud COS. In production mode the server refuses to start until operator details, a contact email, mail settings and encryption keys are configured.

### Privacy by design

- Charts are computed in the browser and are not saved to the server unless the user chooses to.
- City search sends only the place name; historical climate lookups require explicit consent.
- Passwords use salted scrypt hashes, sessions store only token hashes, and the journal is AES-GCM encrypted.
- Users can export all their data and delete their account.

### Acknowledgements

- Lunar calendar, solar terms and stems/branches: [lunar-javascript](https://github.com/6tail/lunar-javascript) (MIT)
- Geocoding and historical weather: [Open-Meteo](https://open-meteo.com/)
- Equation-of-time approximation: NOAA solar position method

### License

[Apache License 2.0](LICENSE). Bundled third-party components keep their own licenses; see [NOTICE](NOTICE).

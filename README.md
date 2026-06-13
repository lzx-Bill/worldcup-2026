# 2026 美加墨世界杯 · 中文专题

[中文](#chinese) · [English](#english)

---

<a id="chinese"></a>

# 🇨🇳 中文 / Chinese

一个 **零依赖** 的 2026 国际足联世界杯(美加墨联办)中文展示站点。**单页 + 详情页** 纯静态站点,无 npm / 无构建 / 无后端,所有数据驱动来自两个本地 JSON 文件。

> ⚠ 本项目为非商业球迷专题,所有球员 / 赛事信息以 **FIFA 官方公告** 为准。

## 截图预览

### 主页 · 顶部 + 48 队网格

| 顶部(国家旗帜 + 状态徽章) | 48 队详细资料网格 |
| --- | --- |
| ![首页 hero](assets/screenshots/01-home-hero.png) | ![48 队网格](assets/screenshots/02-home-teams-grid.png) |

### 球队详情页(以法国为例)

| 详情页 banner + 主帅 | 26 人完整名单(按位置分组) |
| --- | --- |
| ![法国详情](assets/screenshots/03-team-france.png) | ![26 人名单](assets/screenshots/04-team-squad.png) |

### 12 组分组对阵

![12 组分组](assets/screenshots/05-home-groups.png)

## 主要功能

- 🏠 **主页 13 个区块**:数字、赛制、12 组分组、积分榜、夺冠热门、实时赛程、16 城、48 队速览、**48 队详细资料**、国足、历届冠军、票务转播、旅行贴士
- 📋 **独立球队详情页**:`team.html?code=FRA` 单文件路由,展示 26 人完整名单 / 主帅 / 晋级之路 / 关键球星
- 🔄 **30 秒自动刷新**,拉取最新赛程
- ↩️ **智能返回**:从球队详情返回主页时,自动恢复滚动到原浏览位置
- 📱 **响应式 + 大量动画**:AOS 滚动入场 + GSAP Hero 时间线

## 包含的球队数据(48 队全部)

- ✅ **15 队完整 26 人名单**:法/巴/阿/英/西/葡/德/摩/荷/比/克/瑞/美/墨/加
- 🟡 **4 队不完整名单**(源数据不全):日/韩/葡/德(含 `squadIncomplete` 标记,详情页会显示提示)
- ⚪ **29 队仅含基础信息**(教练/分组/晋级之路),名单字段为空待补

> 揭幕战 = 🇲🇽 墨西哥 2-0 🇿🇦 南非(2026/06/11 阿兹特克体育场,基尼奥内斯 9' / 希门尼斯 51' 进球,全场 3 红牌创揭幕战纪录)。

## 如何运行

```bash
# 任意 HTTP 服务器即可(必须用 HTTP,不能双击 file://)
python -m http.server 8000
# 浏览器打开 http://localhost:8000
```

也可用 `npx http-server` 或 `php -S localhost:8000`。

## 如何更新数据

### 比赛/赛程(`data/matches.json`)

```json
{
  "id": 1, "date": "2026-06-11", "time": "15:00",
  "stage": "小组赛 A 组第 1 轮",
  "home": "墨西哥", "homeFlag": "🇲🇽",
  "away": "南非", "awayFlag": "🇿🇦",
  "score": "2-0", "status": "已结束",
  "venue": "阿兹特克体育场", "city": "墨西哥城"
}
```

修改后 30 秒内页面自动刷新(或手动刷新浏览器立即生效)。

### 球队信息(`data/teams.json`)

```json
{
  "code": "FRA", "name": "法国", "flag": "🇫🇷",
  "group": "I", "fifaRank": 2,
  "coach": { "name": "迪迪埃·德尚", "age": 56, "tenure": "2012 至今", "style": "4-3-3 防守反击" },
  "keyPlayers": ["姆巴佩", "登贝莱", "坎特"],
  "squad": [
    { "position": "FW", "name": "姆巴佩", "club": "皇家马德里", "number": 10, "isCaptain": true }
  ]
}
```

## 技术栈

- HTML5 + Tailwind CSS (CDN)
- AOS 滚动入场动画(CDN)
- GSAP Hero 时间线动画(CDN)
- Vanilla JavaScript(无框架、无构建)
- 零后端 / 零 npm / 零构建步骤

## 数据来源

FIFA 官网、ESPN、新华社、央视体育、中国日报、腾讯体育、搜狐体育 — 见 `data/teams.json` 末尾 `sources` 字段。

## 文件结构

```
2026-football/
├── index.html              # 主页(13 个区块)
├── team.html               # 球队详情页
├── data/
│   ├── matches.json        # 赛程/比分/分组/积分/历史/票务
│   └── teams.json          # 48 队信息
├── styles/custom.css       # 品牌色、动画
├── scripts/
│   ├── app.js              # 主页渲染
│   └── team.js             # 详情页
├── assets/
│   └── screenshots/        # README 截图
└── README.md / CLAUDE.md / .gitignore
```

## 隐私

仓库中**不含**任何个人身份信息、API 密钥、cookie、token。球员与赛事数据均为公开报道(数据源声明见上)。`lastUpdated` 时间戳仅为维护时间记录。

---

<a id="english"></a>

# 🇬🇧 English

A **zero-dependency**, pure-static 2026 FIFA World Cup (USA · Canada · Mexico) Chinese-language showcase site. Single-page + detail page, **no npm / no build step / no backend**. All content is driven by two local JSON files.

> ⚠ This is a non-commercial fan project. All player / match information is subject to **official FIFA announcements**.

## Preview

### Home page · Hero & 48-Team Grid

| Hero (floating flags + status badge) | 48-Team Detail Grid |
| --- | --- |
| ![Home hero](assets/screenshots/01-home-hero.png) | ![Teams grid](assets/screenshots/02-home-teams-grid.png) |

### Team Detail Page (France as example)

| Detail banner + coach | 26-player squad grouped by position |
| --- | --- |
| ![France detail](assets/screenshots/03-team-france.png) | ![26-player squad](assets/screenshots/04-team-squad.png) |

### 12-Group Draw

![12 groups](assets/screenshots/05-home-groups.png)

## Features

- 🏠 **13 home-page sections**: stats, format, 12 groups, standings, favorites, live matches, 16 host cities, 48-team quick view, **48-team detail cards**, China national team, history, ticketing, travel
- 📋 **Standalone team detail page** (`team.html?code=FRA`): 26-player squad, coach, qualifying path, key players
- 🔄 **30-second auto-refresh** for match data
- ↩️ **Smart back-navigation**: returning from team detail restores your scroll position
- 📱 **Responsive + heavy animation**: AOS scroll-in + GSAP hero timeline

## Data Coverage (48 teams total)

- ✅ **15 teams with full 26-man squads**: France / Brazil / Argentina / England / Spain / Portugal / Germany / Morocco / Netherlands / Belgium / Croatia / Switzerland / USA / Mexico / Canada
- 🟡 **4 teams with partial squads** (flagged `squadIncomplete`): Japan / Korea / Portugal / Germany
- ⚪ **29 teams** with basic info (coach / group / qualifying path) — squad array is empty pending official release

> Opening match = 🇲🇽 Mexico 2-0 🇿🇦 South Africa (2026-06-11, Estadio Azteca, Quinones 9' / Jimenez 51', 3 red cards — a record).

## Run Locally

```bash
# Any static HTTP server (must use HTTP, not file://)
python -m http.server 8000
# Open http://localhost:8000
```

## Update Data

### Matches (`data/matches.json`)

```json
{
  "id": 1, "date": "2026-06-11", "time": "15:00",
  "stage": "Group A R1",
  "home": "Mexico", "homeFlag": "🇲🇽",
  "away": "South Africa", "awayFlag": "🇿🇦",
  "score": "2-0", "status": "Finished",
  "venue": "Estadio Azteca", "city": "Mexico City"
}
```

Changes auto-refresh within 30 seconds (or reload the browser to see immediately).

### Teams (`data/teams.json`)

```json
{
  "code": "FRA", "name": "France", "flag": "🇫🇷",
  "group": "I", "fifaRank": 2,
  "coach": { "name": "Didier Deschamps", "age": 56, "tenure": "2012-present", "style": "4-3-3 counter" },
  "keyPlayers": ["Mbappe", "Dembele", "Kante"],
  "squad": [
    { "position": "FW", "name": "Mbappe", "club": "Real Madrid", "number": 10, "isCaptain": true }
  ]
}
```

## Tech Stack

- HTML5 + Tailwind CSS (via CDN)
- AOS scroll-in animations (via CDN)
- GSAP hero timeline (via CDN)
- Vanilla JavaScript
- Zero backend / zero npm / zero build

## Data Sources

FIFA.com, ESPN, Xinhua, CCTV Sports, China Daily, Tencent Sports, Sohu Sports — see `data/teams.json` `sources` field.

## File Layout

```
2026-football/
├── index.html              # Home (13 sections)
├── team.html               # Team detail
├── data/
│   ├── matches.json        # Schedule / scores / groups / standings / history / tickets
│   └── teams.json          # 48 teams
├── styles/custom.css
├── scripts/
│   ├── app.js              # Home renderer
│   └── team.js             # Detail page
├── assets/
│   └── screenshots/        # README screenshots
└── README.md / CLAUDE.md / .gitignore
```

## Privacy

This repository contains **no PII, API keys, cookies, or tokens**. Player and match data are sourced from public reporting (sources listed above). The `lastUpdated` timestamp is purely a maintenance marker.

## License

Non-commercial fan project. Team names, player names, club names, and competition marks are property of their respective owners. Use at your own risk for educational/personal purposes only.

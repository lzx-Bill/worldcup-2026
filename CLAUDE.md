# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概览

2026 美加墨世界杯中文/英文双语展示专题页。**单页 + 详情页**纯静态站点,无构建步骤。
- **主页** `index.html` 含 13 个区块(顶部/数据/赛制/分组/积分榜/热门/赛程/城市/球队速览/球队详情/国足/历史/票务/旅行)
- **英文主页** `en/index.html` — 完整英文版,顶部"CN 中文"按钮切换
- **详情页** `team.html?code=FRA` 动态加载 48 队中任一队详情
- **英文详情页** `en/team.html?code=FRA`

数据更新方式:
- `data/matches.json` 比赛/赛程/比分/分组/积分/历史/票务,30 秒自动刷新
- `en/data/matches.json` 英文版数据(手动同步)
- `data/teams.json` 48 队信息(含 18 支热门完整 26 人名单)
- `en/data/teams.json` 英文版球队数据

### 语言切换机制
- 根目录 `index.html` 在 `head` 前用 inline script 设 `window.DATA_BASE = './data'`
- `en/index.html` 在 inline script 设 `window.DATA_BASE = './data'`(从 en 子目录出发,需用 `./`)
- 顶部右上角有"CN 中文"/"EN"圆形按钮互跳
- JS 内部用 `getDataBase()` 函数运行时读取 `window.DATA_BASE`,确保子目录路径正确

## 常用命令

### 启动本地服务器(任选其一)
```bash
# Python 3(推荐,无需依赖)
python -m http.server 8000

# Node.js
npx http-server -p 8000
```
然后浏览器打开 <http://localhost:8000>。

### 验证资源可访问
```bash
curl -I http://localhost:8000/
curl -I http://localhost:8000/data/matches.json
curl -I http://localhost:8000/data/teams.json
curl -I http://localhost:8000/scripts/app.js
curl -I http://localhost:8000/scripts/team.js
curl -I http://localhost:8000/team.html
```

**注意**:直接双击 `index.html` 在 `file://` 协议下浏览器会拒绝 `fetch()`,数据加载失败。**必须用 HTTP 服务器**。

## 文件结构(关键)

```
2026-football/
├── index.html              # 单页应用入口,13 个区块
├── team.html               # 球队详情页(?code=FRA 等)
├── data/
│   ├── matches.json        # 赛程/分组/积分榜/历史/票务
│   └── teams.json          # 48 队信息(18 队含完整 26 人名单)
├── styles/custom.css       # 品牌色变量、动画、所有区块样式
├── scripts/
│   ├── app.js              # 主页渲染 + 30 秒定时刷新
│   └── team.js             # 详情页:解析 ?code=,渲染球队信息
└── README.md / CLAUDE.md
```

## 架构要点

### 数据流
1. 主页加载 → `app.js` 的 DOMContentLoaded
2. `loadData()` 拉 `matches.json`(带时间戳防缓存)
3. `renderAll()` 分发到 13 个区块
4. `renderTeamsGrid()` 异步拉 `teams.json`,渲染主页球队卡片
5. `setInterval(renderAll, 30000)` 30 秒自动重渲染
6. AOS 滚动入场 + GSAP Hero 时间线动画在初始化时启动

### 详情页流程(`team.html`)
1. `team.js` 解析 `?code=` 参数(大写化)
2. 拉 `teams.json`,`find(t => t.code === code)`
3. 找到:渲染 banner / 主帅 / 晋级之路 / 26 人名单(按位置 GK/DF/MF/FW 分组)
4. 没找到:显示红色"未找到该球队"状态 + 返回首页链接
5. 名单为空(`squad: []` 或未填):显示"待补"占位说明

### `matches.json` 与 `teams.json` 区分
- `matches.json`:单场比赛/赛事元数据,变化频繁,主页 30 秒刷新
- `teams.json`:球队信息(几乎不变,只在官方公布时更新),详情页才用
- **不要混用**:不要把球队 26 人名单放到 matches.json

### 状态分类逻辑(`scripts/app.js:55-63`)
- `"进行中"` / `"LIVE"` → 红色脉冲边框
- `"已结束"` / `"FT"` → 灰色徽章 + 显示比分
- `"即将开始"` / `"待开赛"` → 蓝色徽章 + "VS" 占位

## 修改数据时不要做的事

- 不要在 `index.html` / `team.html` 里嵌入硬编码数据 — 所有内容都应来自 JSON
- 不要把球队名单散落到多个文件 — 统一在 `data/teams.json`
- 不要把 `setInterval` 的 30 秒改大 — 用户体验下降;调整在 `REFRESH_INTERVAL_MS`
- 不要为每队新建 HTML — 详情页是单文件 + ?code= 路由

## 球队详情 18 队完整名单已收录

法/巴/阿/英/西/葡/德/摩洛哥/荷/比/克/瑞士/美/墨/加/日/韩/乌拉圭/哥伦比亚

其余 30 队仅含基础信息(教练/分组/晋级之路/关键球星),**用户后续可手动补充 `squad` 数组**。补充时遵守 `team.js` 中的字段格式。

## 设计 token

品牌色在 `styles/custom.css` 顶部 `:root` 变量定义:
- `--fifa-blue: #326295`
- `--fifa-red: #D10429`
- `--fifa-gold: #F5C518`

所有区块样式都引用这些变量,**修改颜色从这里改**,不要在各处散改。

## 验证清单(改完后)

1. 启动 HTTP server
2. 打开主页,确认 13 个区块全部渲染、侧边导航可跳转
3. 滚动到 `#team-detail`,确认 48 张球队卡片显示(带"26人完整"或"名单待补"徽章)
4. 点击任意球队 → 跳转到 `team.html?code=XXX`,显示完整详情
5. 测试错误路径:`team.html?code=XXX`(无效代码)显示"未找到"状态
6. 改 `data/matches.json` 里某场比赛的 `score`,刷新浏览器,30 秒内应反映
7. 改 `data/teams.json` 里某球队的 `squad`,刷新对应详情页应反映
8. 浏览器 DevTools Console 无报错

## 已知限制

- 真实比分**不会**从外部 API 自动拉取(避免 CORS/付费 key)
- 30 支非热门球队的 26 人名单待官方公布后手动补充
- 全部 JSON 修改后需等 30 秒(或手动刷新)才能在主页看到

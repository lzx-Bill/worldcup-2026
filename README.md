# 2026 美加墨世界杯 · 实时专题页

一个关于 2026 FIFA 男足世界杯的中文展示网页(48 队首次扩军 + 三国联办)。

## 在线运行

### 方式 1:直接双击 `index.html`
最简单。**注意**:`fetch('./data/matches.json')` 在 `file://` 协议下大部分浏览器会拒绝,数据加载会失败。

### 方式 2(推荐):启动本地 HTTP 服务器
任选其一:

```bash
# Python 3
python -m http.server 8000

# Node.js (需安装 http-server)
npx http-server -p 8000

# PHP
php -S localhost:8000
```

然后浏览器打开 <http://localhost:8000>。

## 如何更新比赛数据 ⭐

页面所有比赛/赛程/比分都来自 `data/matches.json`,**无需改任何 HTML/JS,只要编辑这个 JSON 文件即可**。

### 单场比赛的字段说明

```json
{
  "id": 1,
  "date": "2026-06-11",
  "time": "15:00",
  "beijingTime": "2026-06-12 03:00",
  "stage": "小组赛 A 组第 1 轮",
  "home": "墨西哥",
  "homeFlag": "🇲🇽",
  "away": "南非",
  "awayFlag": "🇿🇦",
  "score": "2-0",            // 比赛结束后填入,未开始填 null
  "status": "已结束",          // 三个值: "进行中" / "已结束" / "即将开始" / "待开赛"
  "venue": "阿兹特克体育场",
  "city": "墨西哥城",
  "scorers": [
    { "team": "home", "player": "基尼奥内斯", "minute": 9 }
  ],
  "redCards": 3,
  "highlights": "揭幕战,东道主墨西哥 2-0 取胜,全场 3 张红牌创揭幕战纪录。"
}
```

### 状态值含义
- `"进行中"` → 卡片显示红色 LIVE 边框 + 脉冲动画
- `"已结束"` → 显示比分,灰色徽章
- `"即将开始"` → 蓝色徽章,显示"VS"
- `"待开赛"` → 同"即将开始",但排在下方

### 添加新比赛
直接复制上面这个 JSON 块,改 `id` 和其他字段,粘贴到 `data.matches` 数组里。

### 更新比分
- 把 `"score": null` 改成 `"score": "3-1"`
- 把 `"status": "即将开始"` 改成 `"status": "已结束"`
- 补全 `scorers` 数组

保存后 **30 秒内**页面会自动刷新(无需手动刷新浏览器)。

### 立即生效?
修改 JSON 后想立即看效果,刷新浏览器即可(无需等 30 秒)。

## 手动维护清单(赛事期间)

| 阶段 | 维护动作 |
|------|---------|
| 比赛开始前 | 把 `status` 改为 `"进行中"` |
| 比赛中 | 持续更新 `score`(半场、终场) |
| 比赛结束后 | `status: "已结束"`、填入最终 `score` 和 `scorers` |
| 比赛日结束后 | 修改顶层 `lastUpdated` 字段为当前北京时间 |

## 文件结构

```
2026-football/
├── index.html              # 主页面(13 个区块)
├── team.html               # 球队详情页(?code=FRA 单文件)
├── data/
│   ├── matches.json        # 赛程/比分/分组/积分/历史/票务
│   └── teams.json          # ⭐ 48 队完整信息(含 18 队 26 人名单)
├── styles/
│   └── custom.css          # 品牌色、动画、所有区块样式
├── scripts/
│   ├── app.js              # 主页渲染 + 30 秒刷新
│   └── team.js             # 详情页逻辑(解析 ?code=)
└── README.md / CLAUDE.md
```

## 技术栈

- **HTML + Tailwind CSS** (CDN,无构建)
- **AOS** 滚动入场动画
- **GSAP** Hero 时间线动画
- **Vanilla JS** 数据加载与渲染
- 30 秒定时刷新(模拟"实时")

## 已知限制

- 真实比分**不会自动**从 API 拉取(避免跨域/付费 API),需要用户手动更新 JSON
- 球队分组的完整 12 组对阵表尚未确定,初次发布仅展示揭幕战与若干示例比赛,后续按需补全

## 数据来源

FIFA 官网、ESPN、新华社、央视体育、中国日报 — 见 `matches.json` 末尾 `sources` 字段。

## 球队详情页 `team.html`

主页 `#team-detail` 区块列出 48 队卡片,点击任意卡片进入 `team.html?code=XXX` 详情页。

### URL 参数
- `?code=` 3 字母 FIFA 代码,大小写不敏感
- 例:`team.html?code=FRA`(法国)/ `team.html?code=BRA`(巴西)/ `team.html?code=ARG`(阿根廷)
- 错误代码(未知球队)显示"未找到"状态

### `data/teams.json` 球队数据字段

```json
{
  "code": "FRA",                      // 3 字母 FIFA 代码(URL 用)
  "name": "法国", "flag": "🇫🇷",
  "confederation": "欧洲",
  "group": "I",                       // 所在组
  "fifaRank": 2, "favorite": true,
  "coach": { "name": "...", "age": 56, "tenure": "2012 至今", "style": "4-3-3 防守反击" },
  "worldCupHistory": "1998/2018 冠军,2022 亚军",
  "qualifying": "欧洲区 I 组第一直接晋级",
  "keyPlayers": ["姆巴佩", "登贝莱", "坎特"],
  "squadListNote": "5/15 官方公布,共 26 人",
  "squad": [
    { "position": "FW", "positionCn": "前锋", "name": "姆巴佩", "club": "皇家马德里", "number": 10, "isCaptain": true }
    // ... 25 more
  ]
}
```

### 当前收录情况
- **18 支热门** 法/巴/阿/英/西/葡/德/摩洛哥/荷/比/克/瑞士/美国/墨西哥/加拿大/日本/韩国/乌拉圭/哥伦比亚 — 完整 26 人名单
- **30 支其他** — 含教练、FIFA 排名、分组、晋级之路、关键球星(待官方公布后补充 `squad` 数组)

### 补充 26 人名单

在 `data/teams.json` 中找到对应球队(按 `code` 字段定位),在 `squad` 数组里追加球员对象即可:

```json
{
  "position": "FW",      // GK / DF / MF / FW
  "positionCn": "前锋",   // 中文位置(可选)
  "name": "球员姓名",
  "club": "所属俱乐部",
  "number": 9,
  "isCaptain": false      // 队长标记
}
```

### 免责声明
所有 26 人名单基于 2026 年 5-6 月各国官方公布。详情页顶部有红色免责条,默认显示"以 FIFA 官方为准"。如发现错误直接编辑 `teams.json` 即可。

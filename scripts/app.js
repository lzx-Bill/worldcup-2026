/* ===========================================================
 * 2026 美加墨世界杯 — 前端交互逻辑
 * 职责:加载 JSON,渲染赛程/城市/球队,定时刷新,AOS/GSAP 初始化
 * =========================================================== */

const REFRESH_INTERVAL_MS = 30 * 1000; // 30 seconds
function getDataBase() {
  return (typeof window !== 'undefined' && window.DATA_BASE) || './data';
}
function matchesUrl()  { return `${getDataBase()}/matches.json`; }
function teamsUrl()    { return `${getDataBase()}/teams.json`; }

let dataCache = null;
let refreshTimerId = null;

// ========== 工具函数 ==========
function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatLastUpdated(iso) {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return iso;
  }
}

function statusClass(status) {
  if (!status) return 'upcoming';
  if (status.includes('进行中') || status === 'live' || status === 'LIVE') return 'live';
  if (status.includes('已结束') || status === 'finished' || status === 'FT') return 'finished';
  return 'upcoming';
}

function statusText(status) {
  if (!status) return '待开赛';
  if (status.includes('进行中') || status === 'live' || status === 'LIVE') return 'LIVE';
  if (status.includes('已结束') || status === 'finished' || status === 'FT') return '已结束';
  return '即将开始';
}

// ========== 数据加载 ==========
async function loadData() {
  try {
    // 加时间戳避免浏览器缓存
    const res = await fetch(`${matchesUrl()}?t=${Date.now()}&v=en1`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    dataCache = data;
    return data;
  } catch (err) {
    console.error('数据加载失败:', err);
    return dataCache; // 失败时回退到上次缓存
  }
}

// ========== 比赛卡片渲染 ==========
function renderMatchCard(m) {
  const sCls = statusClass(m.status);
  const sText = statusText(m.status);
  const scoreDisplay = m.score
    ? `<div class="score">${escapeHtml(m.score)}</div>`
    : `<div class="score vs">VS</div>`;

  const scorersHtml = (m.scorers && m.scorers.length)
    ? `<div class="match-scorers">⚽ ${m.scorers
        .map(s => `${escapeHtml(s.player)}${s.minute ? ` ${s.minute}'` : ''}`)
        .join(' · ')}</div>`
    : '';

  const redCardHtml = m.redCards
    ? `<div class="match-scorers" style="color:#ff6b78;">🟥 ${m.redCards} 张红牌</div>`
    : '';

  const highlightsHtml = m.highlights
    ? `<div class="match-scorers" style="color:#9ca3af; margin-top:0.5rem; font-style:italic;">"${escapeHtml(m.highlights)}"</div>`
    : '';

  return `
    <div class="match-card ${sCls === 'live' ? 'live' : ''}" data-aos="fade-up">
      <div class="match-meta">
        <span>${escapeHtml(m.stage)}</span>
        <span>${escapeHtml(m.date)} ${escapeHtml(m.time || '')}</span>
      </div>
      <div class="match-teams">
        <div class="team">
          <div class="team-flag">${escapeHtml(m.homeFlag || '🏳️')}</div>
          <div class="team-name">${escapeHtml(m.home)}</div>
        </div>
        ${scoreDisplay}
        <div class="team">
          <div class="team-flag">${escapeHtml(m.awayFlag || '🏳️')}</div>
          <div class="team-name">${escapeHtml(m.away)}</div>
        </div>
      </div>
      <div class="flex items-center justify-between flex-wrap gap-2">
        <span class="match-status ${sCls}">${sText}</span>
        <span class="text-xs text-gray-500">📍 ${escapeHtml(m.city)} · ${escapeHtml(m.venue)}</span>
      </div>
      ${scorersHtml}
      ${redCardHtml}
      ${highlightsHtml}
    </div>
  `;
}

function renderMatches(matches) {
  const live = matches.filter(m => statusClass(m.status) === 'live');
  const finished = matches.filter(m => statusClass(m.status) === 'finished');
  const upcoming = matches.filter(m => statusClass(m.status) === 'upcoming');

  document.getElementById('liveMatches').innerHTML = live.length
    ? live.map(renderMatchCard).join('')
    : `<p class="text-gray-500 text-sm col-span-full">${window.LANG === 'en' ? 'No live matches currently' : '暂无进行中的比赛'}</p>`;

  document.getElementById('upcomingMatches').innerHTML = upcoming.length
    ? upcoming.slice(0, 6).map(renderMatchCard).join('')
    : `<p class="text-gray-500 text-sm col-span-full">${window.LANG === 'en' ? 'No upcoming matches' : '暂无即将开始的比赛'}</p>`;

  document.getElementById('finishedMatches').innerHTML = finished.length
    ? finished.slice(0, 6).map(renderMatchCard).join('')
    : `<p class="text-gray-500 text-sm col-span-full">${window.LANG === 'en' ? 'No finished matches yet' : '暂无已结束的比赛'}</p>`;

  // 重新触发 AOS(动态渲染后)
  if (window.AOS) AOS.refresh();
}

// ========== 主办城市渲染 ==========
function renderCities(cities) {
  const countryMap = { '美国': 'us', '墨西哥': 'mexico', '加拿大': 'canada' };
  const html = cities.map((c, i) => `
    <div class="city-card ${countryMap[c.country] || ''}" data-aos="zoom-in" data-aos-delay="${i * 40}">
      <div class="city-name">${escapeHtml(c.city)} <span class="text-sm text-gray-500">· ${escapeHtml(c.country)}</span></div>
      <div class="city-stadium">${escapeHtml(c.stadium)}</div>
      <div class="city-meta">
        <span class="city-tag">容量 ${c.capacity ? c.capacity.toLocaleString() : '—'}</span>
        ${c.note ? `<span class="city-tag" style="color:var(--fifa-gold); border:1px solid var(--fifa-gold);">${escapeHtml(c.note)}</span>` : ''}
      </div>
    </div>
  `).join('');
  document.getElementById('citiesGrid').innerHTML = html;
}

// ========== 大洲球队渲染 ==========
function renderConfederations(teamsByConf) {
  const html = Object.entries(teamsByConf).map(([conf, teams], i) => `
    <div class="confederation-section" data-aos="fade-up" data-aos-delay="${i * 80}">
      <div class="confederation-title">${escapeHtml(conf)} · ${teams.length} 队</div>
      <div class="team-grid">
        ${teams.map(t => {
          const fav = t.favorite ? '<span class="text-yellow-400">⭐</span> ' : '';
          return `<div class="team-pill" title="FIFA 排名 ${t.rank}">${fav}${escapeHtml(t.flag)} ${escapeHtml(t.name)} <span class="text-gray-500 text-xs">#${t.rank}</span></div>`;
        }).join('')}
      </div>
    </div>
  `).join('');
  document.getElementById('confederations').innerHTML = html;
}

// ========== 12 组分组渲染 ==========
function renderGroups(groups) {
  const html = groups.map((g, i) => `
    <div class="group-card" data-aos="zoom-in" data-aos-delay="${i * 30}">
      <div class="group-header">
        <span class="group-letter">${escapeHtml(g.name)}</span>
        <span class="group-conf">${[...new Set(g.teams.map(t => t.confederation))].join(' / ')}</span>
      </div>
      <div class="group-teams">
        ${g.teams.map(t => `
          <div class="group-team">
            <span class="gt-flag">${escapeHtml(t.flag)}</span>
            <span class="gt-name">${escapeHtml(t.name)}</span>
            <span class="gt-rank">#${t.rank}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
  document.getElementById('groupsGrid').innerHTML = html;
}

// ========== 积分榜渲染 ==========
function renderStandings(standings) {
  const html = Object.entries(standings).map(([groupName, teams], i) => {
    const sorted = [...teams].sort((a, b) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      const gdA = a.gf - a.ga, gdB = b.gf - b.ga;
      if (gdB !== gdA) return gdB - gdA;
      return b.gf - a.gf;
    });
    return `
      <div class="standings-card" data-aos="fade-up" data-aos-delay="${i * 50}">
        <div class="standings-header">
          <span class="standings-group">${escapeHtml(groupName)} 组</span>
          <span class="standings-meta">${sorted[0].played} 场已赛</span>
        </div>
        <table class="standings-table">
          <thead>
            <tr>
              <th>#</th><th class="text-left">球队</th>
              <th>场</th><th>胜</th><th>平</th><th>负</th>
              <th>进</th><th>失</th><th>净</th><th class="pts">分</th>
            </tr>
          </thead>
          <tbody>
            ${sorted.map((t, idx) => `
              <tr class="${idx < 2 ? 'qualify' : ''}">
                <td class="rank">${idx + 1}</td>
                <td class="team-cell">
                  <span class="t-flag">${escapeHtml(t.flag)}</span>
                  <span>${escapeHtml(t.team)}</span>
                </td>
                <td>${t.played}</td>
                <td>${t.won}</td>
                <td>${t.draw}</td>
                <td>${t.lost}</td>
                <td>${t.gf}</td>
                <td>${t.ga}</td>
                <td class="${(t.gf - t.ga) > 0 ? 'pos' : (t.gf - t.ga) < 0 ? 'neg' : ''}">${(t.gf - t.ga) > 0 ? '+' : ''}${t.gf - t.ga}</td>
                <td class="pts">${t.pts}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="standings-legend">前 2 名(高亮)直接晋级 32 强</div>
      </div>
    `;
  }).join('');
  document.getElementById('standingsGrid').innerHTML = html;
}

// ========== 赛制阶段渲染 ==========
function renderFormatStages(t) {
  const stages = [
    { num: '48', name: '小组赛', detail: '12 组 × 4 队' },
    { num: '32', name: '1/16 决赛', detail: '新增轮次' },
    { num: '16', name: '1/8 决赛', detail: '8 场' },
    { num: '8',  name: '1/4 决赛', detail: '4 场' },
    { num: '4',  name: '半决赛', detail: '2 场' },
    { num: '🏆', name: '决赛', detail: '7.19 大都会' }
  ];
  const html = stages.map((s, i) => `
    <div class="bracket-stage" data-aos="flip-left" data-aos-delay="${i * 80}">
      <div class="stage-num">${s.num}</div>
      <div class="stage-name">${s.name}</div>
      <div class="text-xs text-gray-500 mt-1">${s.detail}</div>
    </div>
  `).join('');
  document.getElementById('formatStages').innerHTML = html;
}

// ========== 夺冠热门渲染 ==========
function renderFavorites(favorites) {
  const html = favorites.map((f, i) => `
    <div class="favorite-card" data-aos="fade-up" data-aos-delay="${i * 60}">
      <div class="favorite-top">
        <span class="favorite-rank">#${i + 1}</span>
        <span class="favorite-flag">${escapeHtml(f.flag)}</span>
        <div class="favorite-name-block">
          <div class="favorite-name">${escapeHtml(f.name)}</div>
          <div class="favorite-meta">FIFA 排名 ${f.rank}</div>
        </div>
      </div>
      <div class="favorite-odds">赔率 <strong>${escapeHtml(f.odds)}</strong></div>
      <div class="favorite-stars">⭐ 球星:${f.stars.map(escapeHtml).join(' · ')}</div>
      <div class="favorite-note">${escapeHtml(f.note)}</div>
    </div>
  `).join('');
  document.getElementById('favoritesGrid').innerHTML = html;
}

// ========== 中国队关键战役 ==========
function renderChinaKeyMatches(matches) {
  const html = matches.map((m, i) => `
    <div class="china-match" data-aos="fade-up" data-aos-delay="${i * 80}">
      <div class="china-match-date">${escapeHtml(m.date)}</div>
      <div class="china-match-opp">vs ${escapeHtml(m.opponent)}</div>
      <div class="china-match-result">${escapeHtml(m.result)}</div>
      <div class="china-match-note">${escapeHtml(m.note)}</div>
    </div>
  `).join('');
  document.getElementById('chinaKeyMatches').innerHTML = html;
}

// ========== 历史与纪录 ==========
function renderHistory(history) {
  document.getElementById('historyTrophies').innerHTML = history.trophies.map(t => `
    <tr class="border-t border-white/10">
      <td class="py-2 font-bold text-yellow-400">${t.year}</td>
      <td>${escapeHtml(t.host)}</td>
      <td>🏆 ${escapeHtml(t.champion)}</td>
      <td class="text-gray-400">${escapeHtml(t.runnerUp)}</td>
    </tr>
  `).join('');

  const max = history.mostTitles[0].count;
  document.getElementById('historyMostTitles').innerHTML = history.mostTitles.map((t, i) => `
    <div class="title-bar-row">
      <span class="title-bar-rank">${i + 1}</span>
      <span class="title-bar-name">${escapeHtml(t.team)}</span>
      <div class="title-bar-track">
        <div class="title-bar-fill" style="width: ${(t.count / max) * 100}%"></div>
      </div>
      <span class="title-bar-count">${t.count} 星</span>
    </div>
  `).join('');

  document.getElementById('historyRecords').innerHTML = history.records.map((r, i) => `
    <div class="record-item" data-aos="zoom-in" data-aos-delay="${i * 60}">
      <div class="record-title">🌟 ${escapeHtml(r.title)}</div>
      <div class="record-detail">${escapeHtml(r.detail)}</div>
    </div>
  `).join('');
}

// ========== 球队详情卡片网格(主页入口) ==========
async function renderTeamsGrid() {
  try {
    const r = await fetch(`${teamsUrl()}?t=${Date.now()}&v=en1`);
    if (!r.ok) return;
    const data = await r.json();
    const html = data.teams.map((t, i) => {
      const fav = t.favorite ? '<span class="team-fav">⭐</span>' : '';
      const groupTxt = t.group && t.group !== '—' ? `${t.group} ${window.LANG === 'en' ? '' : '组'}` : (window.LANG === 'en' ? 'Did Not Qualify' : '未晋级');
      const hasSquad = Array.isArray(t.squad) && t.squad.length > 0;
      const squadBadge = hasSquad
        ? `<span class="team-badge team-badge-ok">26人完整</span>`
        : `<span class="team-badge team-badge-pending">名单待补</span>`;
      return `
        <a href="./team.html?code=${t.code}" class="team-grid-card" data-aos="zoom-in" data-aos-delay="${Math.min(i * 20, 400)}">
          <div class="team-grid-flag">${escapeHtml(t.flag)} ${fav}</div>
          <div class="team-grid-name">${escapeHtml(t.name)}</div>
          <div class="team-grid-meta">
            <span class="team-grid-rank">FIFA #${t.fifaRank}</span>
            <span class="team-grid-group">${escapeHtml(groupTxt)}</span>
          </div>
          <div class="team-grid-coach">主帅:${escapeHtml(t.coach.name)}</div>
          ${squadBadge}
        </a>
      `;
    }).join('');
    const grid = document.getElementById('teamsGrid');
    if (grid) grid.innerHTML = html;

    // ⭐ 给所有球队卡片绑定点击:跳转到详情页时,把当前滚动位置写入 sessionStorage
    // 详情页返回时再读取,实现"返回原位置"
    bindTeamCardClicks();
  } catch (e) {
    console.error('球队数据加载失败:', e);
  }
}

function bindTeamCardClicks() {
  const cards = document.querySelectorAll('.team-grid-card');
  cards.forEach(card => {
    card.addEventListener('click', (e) => {
      // 让 <a> 默认跳转走,但先记下位置
      const scrollY = window.scrollY;
      const href = card.getAttribute('href');
      try {
        sessionStorage.setItem('teamCardScrollY', String(scrollY));
        sessionStorage.setItem('teamCardReferrer', 'index');
      } catch {}
      // 默认行为:让 a 标签的 href 继续生效(不阻止)
    });
  });
}

// ========== 返回时自动恢复滚动位置 ==========
function restoreScrollPosition() {
  // 来源 1:从详情页带过来的 scrollY(优先)
  // 来源 2:URL hash(如 #team-detail),平滑滚到锚点
  // 来源 3:用户自然访问,不恢复
  try {
    const saved = sessionStorage.getItem('teamCardScrollY');
    if (saved !== null) {
      const y = parseInt(saved, 10);
      if (!isNaN(y) && y > 0) {
        // 用 requestAnimationFrame 等首次渲染完成
        requestAnimationFrame(() => {
          // 二次 rAF:等图片/AOS 完成布局,避免计算偏差
          requestAnimationFrame(() => {
            window.scrollTo(0, y);
            // 清除,避免下次刷新又跳
            sessionStorage.removeItem('teamCardScrollY');
            sessionStorage.removeItem('teamCardReferrer');
          });
        });
        return true;
      }
    }
  } catch {}
  return false;
}

// ========== 票务与转播 ==========
function renderTickets(ticketing) {
  document.getElementById('ticketPhases').innerHTML = ticketing.presalePhases.map(p => {
    const cls = p.status.includes('进行中') ? 'phase-active' : (p.status.includes('已结束') ? 'phase-done' : 'phase-future');
    return `
      <div class="phase-row ${cls}">
        <span class="phase-status">${escapeHtml(p.status)}</span>
        <div>
          <div class="phase-name">${escapeHtml(p.phase)}</div>
          <div class="phase-date">${escapeHtml(p.date)}</div>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('ticketPriceRange').textContent =
    `💰 票价:${ticketing.priceRange}  ·  平台:${ticketing.platform}`;

  document.getElementById('ticketBroadcast').innerHTML = Object.entries(ticketing.broadcast)
    .map(([region, plats]) => `
      <div class="broadcast-row">
        <span class="broadcast-region">${escapeHtml(region)}</span>
        <span class="broadcast-plats">${escapeHtml(plats)}</span>
      </div>
    `).join('');
}

// ========== 旅行贴士渲染 ==========
function renderTravel(travel) {
  document.getElementById('visaList').innerHTML = Object.entries(travel.visa)
    .map(([k, v]) => `<li><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</li>`).join('');

  document.getElementById('currencyList').innerHTML = Object.entries(travel.currency)
    .map(([k, v]) => `<li><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</li>`).join('');

  document.getElementById('tzText').innerHTML = escapeHtml(travel.timezones);

  document.getElementById('langList').innerHTML = Object.entries(travel.language)
    .map(([k, v]) => `<li><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</li>`).join('');

  document.getElementById('tipsList').innerHTML = travel.tips
    .map(t => `<li>${escapeHtml(t)}</li>`).join('');
}

// ========== Hero 初始化 ==========
function renderHero(data) {
  document.getElementById('heroDates').textContent =
    `${data.tournament.dates} · ${data.tournament.durationDays} ${window.LANG === 'en' ? 'days' : '天'} · ${data.tournament.venues} ${window.LANG === 'en' ? 'cities' : '座城市'}`;
  document.getElementById('stageBadgeText').textContent =
    `${data.currentStage} · ${data.tournament.name}`;
  document.getElementById('lastUpdate').textContent =
    `最后更新:${formatLastUpdated(data.lastUpdated)}`;
}

// ========== 主入口 ==========
async function renderAll() {
  const data = await loadData();
  if (!data) return;

  renderHero(data);
  renderMatches(data.matches);
  renderFormatStages(data.tournament);
  renderGroups(data.groups || []);
  renderStandings(data.standings || {});
  renderFavorites(data.favorites || []);
  renderCities(data.hostCities);
  renderConfederations(data.teamsByConfederation);
  renderTravel(data.travel);
  renderHistory(data.history);
  renderTickets(data.ticketing);
  renderTeamsGrid(); // 异步,不影响主流程

  // 中国队
  if (data.chinaTeam) {
    document.getElementById('chinaConsecutive').textContent = data.chinaTeam.consecutiveMissed;
    document.getElementById('chinaGroup').textContent = data.chinaTeam.qualifyingGroup;
    document.getElementById('chinaStanding').textContent = data.chinaTeam.finalStanding;
    document.getElementById('chinaSummary').textContent = data.chinaTeam.summary;
    if (data.chinaTeam.keyMatches) renderChinaKeyMatches(data.chinaTeam.keyMatches);
  }

  // 数据来源
  if (data.sources && data.sources.length) {
    document.getElementById('sourceList').textContent = data.sources.slice(0, 4).join('、');
  }
}

function initGSAP() {
  if (!window.gsap) return;
  // Hero 标题时间线动画
  gsap.from('#heroTitle', { y: 40, opacity: 0, duration: 1, ease: 'power3.out' });
  gsap.from('.status-badge', { y: -20, opacity: 0, duration: 0.8, delay: 0.2 });
  gsap.from('#heroDates', { y: 20, opacity: 0, duration: 0.8, delay: 0.6 });
  gsap.from('header a', {
    y: 20,
    opacity: 0,
    duration: 0.6,
    delay: 0.9,
    stagger: 0.15
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  // 关闭浏览器自动滚动恢复,避免和我们手动恢复冲突
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  // 初始化 AOS
  if (window.AOS) {
    AOS.init({
      duration: 800,
      once: true,
      offset: 80,
      easing: 'ease-out-cubic'
    });
  }

  await renderAll();
  initGSAP();
  initSideNav();
  restoreScrollPosition();   // ⭐ 详情页返回时,自动滚回原位置

  // 定时刷新(不重新初始化 GSAP,避免动画重复)
  refreshTimerId = setInterval(async () => {
    await renderAll();
  }, REFRESH_INTERVAL_MS);
});

// 离开页面前清理定时器
window.addEventListener('beforeunload', () => {
  if (refreshTimerId) clearInterval(refreshTimerId);
});

// ========== 侧边导航:滚动显示/隐藏 + 当前区块高亮 ==========
function initSideNav() {
  const nav = document.getElementById('sideNav');
  if (!nav) return;

  const links = nav.querySelectorAll('a');
  const sections = Array.from(links).map(a => {
    const targetId = a.getAttribute('href').slice(1);
    return { link: a, target: document.getElementById(targetId) };
  }).filter(s => s.target);

  // 滚动超过一屏才显示导航
  function updateVisibility() {
    if (window.scrollY > window.innerHeight * 0.6) {
      nav.classList.remove('hidden');
    } else {
      nav.classList.add('hidden');
    }
  }

  // 高亮当前可见区块
  function updateActive() {
    const scrollPos = window.scrollY + window.innerHeight * 0.4;
    let activeIdx = -1;
    sections.forEach((s, i) => {
      const rect = s.target.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      if (top <= scrollPos) activeIdx = i;
    });
    sections.forEach((s, i) => {
      s.link.classList.toggle('active', i === activeIdx);
    });
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateVisibility();
        updateActive();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  updateVisibility();
  updateActive();
}

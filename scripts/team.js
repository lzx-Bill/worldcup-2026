/* ===========================================================
 * 球队详情页(team.html)逻辑
 * 1. 解析 URL 的 ?code= 参数
 * 2. 加载 data/teams.json
 * 3. 找到对应球队并渲染
 * 4. 错误时显示"未找到"状态
 * =========================================================== */

const POSITION_CN = {
  GK: '门将',
  DF: '后卫',
  MF: '中场',
  FW: '前锋'
};
const POSITION_EN = {
  GK: 'Goalkeeper', DF: 'Defense', MF: 'Midfield', FW: 'Forward'
};
const POSITION_LABEL = window.LANG === 'en' ? POSITION_EN : POSITION_CN;

const POSITION_ORDER = ['GK', 'DF', 'MF', 'FW'];

function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function showError(detail) {
  document.getElementById('loading').style.display = 'none';
  document.getElementById('mainContent').style.display = 'none';
  const err = document.getElementById('errorState');
  err.style.display = 'flex';
  if (detail) document.getElementById('errorDetail').textContent = detail;
}

function showMain() {
  document.getElementById('loading').style.display = 'none';
  document.getElementById('errorState').style.display = 'none';
  document.getElementById('mainContent').style.display = 'block';
}

// ========== 智能返回 ==========
// 优先级:
//  1. sessionStorage 中的 referrer(从主页点进来)→ 写入 scrollY 后返回
//  2. document.referrer 是 index.html → 同样
//  3. history.length > 1 → history.back()
//  4. 降级:跳转 index.html#team-detail
function smartBack(fallbackHref = 'index.html#team-detail') {
  // 把当前详情页的 code + scrollY 写进 sessionStorage
  // 这样无论用户从详情页跳到哪(首页、其他页),都能恢复
  try {
    const url = new URL(window.location.href);
    const code = url.searchParams.get('code');
    if (code) {
      sessionStorage.setItem('lastViewedTeam', JSON.stringify({
        code,
        scrollY: window.scrollY,
        ts: Date.now()
      }));
    }
  } catch {}

  if (document.referrer && document.referrer.includes('index.html')) {
    // 1. 从主页来的:走 history.back(),主页会读 sessionStorage 还原
    if (window.history.length > 1) {
      history.back();
      return;
    }
  }

  // 2. 降级:跳到主页的球队详情区块
  window.location.href = fallbackHref;
}

function bindBackLinks() {
  const ids = ['backBtn', 'backErrorLink', 'backNavLink', 'footerBackLink'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        smartBack();
      });
    }
  });
  // 错误状态的"前往首页"降级链接
  const alt = document.getElementById('backHomeAlt');
  if (alt) {
    alt.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'index.html#team-detail';
    });
  }
}

function renderCoach(coach) {
  return `
    <div class="coach-name">${escapeHtml(coach.name)}</div>
    <div class="coach-meta">
      <span>年龄 <strong>${coach.age || '—'}</strong></span>
      <span>任期 <strong>${escapeHtml(coach.tenure || '—')}</strong></span>
    </div>
    <div class="coach-style">战术风格:<strong>${escapeHtml(coach.style || '—')}</strong></div>
  `;
}

function renderSquad(squad) {
  if (!Array.isArray(squad) || squad.length === 0) {
    const en = window.LANG === 'en';
    return `
      <div class="squad-empty">
        <div class="empty-icon">📋</div>
        <h3>${en ? "This team's 26-man squad is not yet indexed" : '该球队 26 人名单暂未收录'}</h3>
        <p>${en ? 'This project currently has full 26-man squads for 18 top teams only.<br>The remaining teams\' squad fields will be added once FIFA publishes them.' : '本项目目前只完整收录了 18 支热门球队的 26 人名单。<br>其余球队的名单字段待 FIFA 官方 / 各国足协正式公布后补充。'}</p>
        <p class="text-xs text-gray-500 mt-3">${en ? 'To add it earlier, edit the <code>data/teams.json</code> file for this team.' : '如需提前补充,可编辑 <code>data/teams.json</code> 中该队的 <code>squad</code> 字段。'}</p>
      </div>
    `;
  }

  // 按位置分组
  const grouped = {};
  squad.forEach(p => {
    const pos = p.position || 'MF';
    if (!grouped[pos]) grouped[pos] = [];
    grouped[pos].push(p);
  });

  // 每组按号码升序
  Object.values(grouped).forEach(arr => arr.sort((a, b) => (a.number || 99) - (b.number || 99)));

  const sections = POSITION_ORDER
    .filter(pos => grouped[pos] && grouped[pos].length > 0)
    .map(pos => {
      const players = grouped[pos];
      return `
        <div class="squad-section">
          <div class="squad-section-head">
            <span class="pos-badge pos-${pos}">${pos}</span>
            <span class="pos-cn">${POSITION_LABEL[pos] || pos}</span>
            <span class="pos-count">${players.length} 人</span>
          </div>
          <div class="squad-grid">
            ${players.map(p => `
              <div class="squad-player ${p.isCaptain ? 'is-captain' : ''}">
                <div class="sp-number">${p.number || '—'}</div>
                <div class="sp-name">
                  ${escapeHtml(p.name)}
                  ${p.isCaptain ? '<span class="sp-cap">©</span>' : ''}
                </div>
                <div class="sp-club">${escapeHtml(p.club || '—')}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

  return `<div class="squad-container">${sections}</div>`;
}

function renderKeyPlayers(players) {
  if (!players || !players.length) return '<span class="text-gray-500 text-sm">暂无</span>';
  return players.map(p => `<span class="key-player-pill">⭐ ${escapeHtml(p)}</span>`).join('');
}

async function loadTeam() {
  const code = (getQueryParam('code') || '').toUpperCase();
  if (!code) {
    showError('URL 缺少 ?code= 参数(例:team.html?code=FRA)');
    return;
  }

  try {
    const r = await fetch(`${window.DATA_BASE || './data'}/teams.json?t=${Date.now()}&v=en1`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();
    const team = data.teams.find(t => (t.code || '').toUpperCase() === code);

    if (!team) {
      showError(`<p style="margin:0.5rem 0;">Team not found: code = "${escapeHtml(code)}"</p><p style="color:#9ca3af; font-size:0.9rem;">Please verify the team code in the URL.</p>`);
      // 显示"前往首页"降级链接
      const alt = document.getElementById('backHomeAlt');
      if (alt) alt.style.display = 'inline-block';
      return;
    }

    // 更新 document.title
    document.title = `${team.flag} ${team.name} · 2026 世界杯`;

    // 填充顶部信息
    document.getElementById('teamFlag').textContent = team.flag;
    document.getElementById('teamName').textContent = `${team.flag} ${team.name}`;
    document.getElementById('teamConf').textContent = team.confederation || '—';
    document.getElementById('teamRank').textContent = team.fifaRank || '—';
    document.getElementById('teamGroup').textContent =
      team.group && team.group !== '—' ? `${team.group} 组` : '未晋级';
    document.getElementById('teamHistory').textContent = team.worldCupHistory || '—';

    const favEl = document.getElementById('teamFav');
    if (team.favorite) favEl.style.display = 'inline-block';

    const squadCount = Array.isArray(team.squad) ? team.squad.length : 0;
    document.getElementById('teamSquadCount').textContent = squadCount > 0 ? squadCount : '待补';
    document.getElementById('teamSquadCountTag').style.color = squadCount > 0 ? '' : 'var(--fifa-gold)';

    document.getElementById('coachBlock').innerHTML = renderCoach(team.coach);
    document.getElementById('teamQualifying').textContent = team.qualifying || '—';
    document.getElementById('teamKeyPlayers').innerHTML = renderKeyPlayers(team.keyPlayers);
    document.getElementById('squadNote').textContent = team.squadListNote || '';
    let noteExtra = '';
    if (team.squadIncomplete && squadCount > 0) {
      noteExtra = `<span style="color:var(--fifa-gold); margin-left:0.75rem;">⚠ 当前收录 ${squadCount} 人,非完整 26 人名单</span>`;
    }
    document.getElementById('squadNote').innerHTML = (team.squadListNote || '') + noteExtra;
    document.getElementById('squadContent').innerHTML = renderSquad(team.squad);

    if (data.sources) {
      document.getElementById('teamSources').textContent = data.sources.join(' / ');
    }

    showMain();

    // 初始化 AOS
    if (window.AOS) AOS.init({ duration: 600, once: true });

    // GSAP 标题入场
    if (window.gsap) {
      gsap.from('.banner-flag', { scale: 0, rotation: -45, duration: 0.8, ease: 'back.out(1.7)' });
      gsap.from('.banner-name', { y: 30, opacity: 0, duration: 0.7, delay: 0.2 });
      gsap.from('.banner-meta > *', { y: -10, opacity: 0, duration: 0.5, delay: 0.4, stagger: 0.1 });
    }
  } catch (e) {
    console.error('加载失败:', e);
    showError(`数据加载失败:${e.message}`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  bindBackLinks();   // 任何时候点击都安全
  loadTeam();
});

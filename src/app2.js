/* ============ API Pad — views & cards ============ */

/* ---------- toast ---------- */
function toast(msg, opts = {}) {
  const root = $('#toastRoot'); if (!root) return null;
  const el = document.createElement('div');
  el.className = `toast ${opts.type || 'info'}`;
  const ic = opts.icon || (opts.type === 'ok' ? 'check' : opts.type === 'bad' ? 'alert' : 'info');
  el.innerHTML = `<span class="t-ic">${icon(ic)}</span><span class="t-txt"></span>
    ${opts.progress ? `<span class="progress-wrap" style="flex-direction:column;flex:1;min-width:120px"><span class="t-msg"></span><span class="progress"><i></i></span></span>` : ''}
    ${opts.actionLabel ? `<button class="t-undo"></button>` : ''}
    <button class="t-x">${icon('x', 13)}</button>`;
  (el.querySelector(opts.progress ? '.t-msg' : '.t-txt')).textContent = msg;
  if (opts.actionLabel) {
    el.querySelector('.t-undo').textContent = opts.actionLabel;
    el.querySelector('.t-undo').onclick = () => { opts.onAction && opts.onAction(); dismiss(); };
  }
  const dismiss = () => { el.classList.add('out'); setTimeout(() => el.remove(), 240); };
  el.querySelector('.t-x').onclick = dismiss;
  root.appendChild(el);
  if (opts.timeout !== 0) setTimeout(dismiss, opts.timeout || 2600);
  return el;
}
function updateProgressToast(el, done, ok, bad, total) {
  if (!el || !el.isConnected) return;
  const msg = el.querySelector('.t-msg'); if (msg) msg.textContent = t('test.progress', { done, total });
  const bar = el.querySelector('.progress i'); if (bar) bar.style.width = (total ? Math.round(done/total*100) : 0) + '%';
}

/* ---------- context menu ---------- */
function closeMenu() { $$('.ctxmenu').forEach(m => m.remove()); }
function openMenu(anchor, items) {
  closeMenu();
  const m = document.createElement('div');
  m.className = 'ctxmenu';
  m.innerHTML = items.map((it, i) => it === '-' ? '<div class="ctx-sep"></div>' :
    `<button class="ctx-item ${it.danger ? 'danger' : ''}" data-mi="${i}">${icon(it.icon || 'chevron')}<span></span></button>`).join('');
  m.querySelectorAll('[data-mi]').forEach(btn => {
    const it = items[+btn.dataset.mi];
    btn.querySelector('span').textContent = it.label;
    btn.onclick = () => { closeMenu(); it.onClick && it.onClick(); };
  });
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  const mw = m.offsetWidth, mh = m.offsetHeight;
  let x = getComputedStyle(document.documentElement).direction === 'rtl' ? r.left : r.right - mw;
  let y = r.bottom + 6;
  x = Math.max(8, Math.min(x, innerWidth - mw - 8));
  if (y + mh > innerHeight - 8) y = Math.max(8, r.top - mh - 6);
  m.style.left = x + 'px'; m.style.top = y + 'px';
  setTimeout(() => {
    const off = e2 => { if (!m.contains(e2.target)) { closeMenu(); document.removeEventListener('pointerdown', off); } };
    document.addEventListener('pointerdown', off);
  }, 0);
  return m;
}

/* ---------- modal infra ---------- */
function closeModal() { const b = $('.modal-backdrop'); if (b) { b.remove(); } }
function openModal(html, opts = {}) {
  closeModal();
  const b = document.createElement('div');
  b.className = 'modal-backdrop';
  b.innerHTML = `<div class="modal ${opts.wide ? 'wide' : ''}">${html}</div>`;
  b.addEventListener('pointerdown', e => { if (e.target === b) closeModal(); });
  $('#modalRoot').appendChild(b);
  return b;
}
function confirmDialog({ title, text, okLabel, danger }) {
  return new Promise(resolve => {
    const b = openModal(`
      <div class="modal-body" style="padding-top:24px">
        <div class="confirm-ic" style="${danger ? '' : 'background:var(--accent-soft);color:var(--accent)'}">${icon(danger ? 'alert' : 'info')}</div>
        <div class="confirm-text">${text}</div>
      </div>
      <div class="modal-acts">
        <button class="btn" data-close>${t('actions.cancel')}</button>
        <button class="btn ${danger ? 'danger' : 'primary'}" data-ok>${okLabel || t('actions.confirm')}</button>
      </div>`);
    b.querySelector('[data-close]').onclick = () => { closeModal(); resolve(false); };
    b.querySelector('[data-ok]').onclick = () => { closeModal(); resolve(true); };
  });
}

/* ---------- key value masking ---------- */
function maskVal(key) {
  const v = String(key.value || '');
  if (RT.revealed.has(key.id)) return esc(v);
  if (!v) return '';
  if (v.length <= 10) return '•'.repeat(Math.max(6, v.length));
  return esc(v.slice(0, 6)) + '•••••••••••' + esc(v.slice(-4));
}

/* ---------- card fragments ---------- */
function sparkHTML(key) {
  const h = (key.history || []).filter(x => x > 0).slice(-8);
  if (h.length < 2) return '';
  const max = Math.max(...h, 1);
  return `<span class="sparkbars" title="${h.join(' / ')} ms">${h.map(v => `<i style="height:${Math.max(14, Math.round(v / max * 100))}%"></i>`).join('')}</span>`;
}
function statusRowHTML(key) {
  const st = key.status || 'unknown';
  const parts = [];
  parts.push(`<span class="st-badge ${st}"><span class="status-dot ${st}" style="width:7px;height:7px;box-shadow:none"></span>${esc(t('st.' + st))}</span>`);
  if (key.latencyMs && (st === 'valid' || st === 'warn')) parts.push(`<span class="lat">${key.latencyMs}ms</span>`);
  parts.push(`<span>${key.lastTestedAt ? esc(t('kc.lastTest', { r: relTime(key.lastTestedAt) })) : esc(t('kc.never'))}</span>`);
  return parts.join('') + sparkHTML(key);
}
function keyRow(prov, key, i) {
  const revealed = RT.revealed.has(key.id);
  const testing = RT.testing.has(key.id);
  const expanded = RT.expandedKeys.has(key.id);
  const st = key.status || 'unknown';
  const nModels = (key.models || []).length;
  const testing2 = testing ? 'testing' : '';
  return `
  <article class="keyrow ${expanded ? 'open' : ''} ${testing2}" data-kid="${key.id}" style="animation-delay:${Math.min(i * 35, 280)}ms">
    <div class="kr-main" data-act="togglekey" data-kid="${key.id}" title="${esc(t('keys.keyDetail'))}">
      <span class="status-dot ${st}"></span>
      <span class="kr-label">${esc(key.label || '—')}</span>
      ${key.isDefault ? `<span class="kr-def">${icon('star', 10)}</span>` : ''}
      <span class="kr-secret mono ${revealed ? 'revealed' : ''}">${maskVal(key)}</span>
      ${key.latencyMs && (st === 'valid' || st === 'warn') ? `<span class="kr-lat" title="${esc(t('keys.latency'))}">${icon('zap', 10)} ${key.latencyMs}ms</span>` : ''}
      ${usageBarHTML(key, prov.id, true)}
      <button class="kr-chip" data-act="models" data-pid="${prov.id}" data-kid="${key.id}" title="${esc(t('keys.models'))}">${icon('layers', 11)} ${nModels || '—'}</button>
      <button class="kr-btn ${testing ? 'testing' : ''}" data-act="test" data-pid="${prov.id}" data-kid="${key.id}" title="${esc(t('actions.test'))}" ${testing ? 'disabled' : ''}>${icon('zap', 13)}</button>
      <button class="kr-btn" data-act="copykey" data-pid="${prov.id}" data-kid="${key.id}" title="${esc(t('kc.copyKeyFull'))}">${icon('copy', 13)}</button>
      <button class="kr-btn" data-act="usage" data-pid="${prov.id}" data-kid="${key.id}" title="${esc(t('usage.setUsage'))}">${icon('gauge', 13)}</button>
      <button class="kr-btn" data-act="keymenu" data-pid="${prov.id}" data-kid="${key.id}" title="${esc(t('actions.edit'))}">${icon('more', 13)}</button>
      <span class="kr-chev">${icon('chevron', 14)}</span>
    </div>
    <div class="kr-detail-wrap"><div class="kr-detail">
      <div class="kc-secret">
        <span class="ks-val ${revealed ? 'revealed' : ''}">${maskVal(key)}</span>
        <button class="ks-btn" data-act="eye" data-kid="${key.id}" title="${esc(t(revealed ? 'kc.hide' : 'kc.reveal'))}">${icon(revealed ? 'eyeoff' : 'eye')}</button>
        <button class="ks-btn" data-act="copykey" data-pid="${prov.id}" data-kid="${key.id}" title="${esc(t('kc.copyKeyFull'))}">${icon('copy')}</button>
      </div>
      <div class="kc-status">${statusRowHTML(key)}</div>
      ${usageBarHTML(key, prov.id)}
      <div class="kc-dates">
        <span class="kd" title="${esc(fmtDate(key.createdAt))}">${icon('plus', 12)} ${esc(t('kc.added', { d: fmtDate(key.createdAt) }))}</span>
        <span class="kd" title="${esc(fmtDate(key.editedAt))}">${icon('pencil', 12)} ${esc(t('kc.edited', { d: fmtDate(key.editedAt) }))}</span>
      </div>
      ${key.notes ? `<div class="kr-note">${icon('info', 11)} ${esc(key.notes)}</div>` : ''}
      <div class="kc-acts">
        <button class="kab primary ${testing ? 'testing' : ''}" data-act="test" data-pid="${prov.id}" data-kid="${key.id}" ${testing ? 'disabled' : ''}>${icon('zap', 14)} ${esc(t('actions.test'))}</button>
        <button class="kab" data-act="copyurl" data-pid="${prov.id}" data-kid="${key.id}" title="${esc(t('kc.copyUrl'))}">${icon('globe', 14)} ${esc(t('kc.copyUrl'))}</button>
        <button class="kab" data-act="copymodels" data-pid="${prov.id}" data-kid="${key.id}" title="${esc(t('kc.copyModels'))}">${icon('layers', 14)} ${(key.models || []).length || '—'}</button>
        <button class="kab" data-act="copyenv" data-pid="${prov.id}" data-kid="${key.id}" title="ENV">${icon('filetext', 14)} ENV</button>
        <button class="kab" data-act="copycurl" data-pid="${prov.id}" data-kid="${key.id}" title="curl">${icon('terminal', 14)} CURL</button>
        <button class="kab" data-act="copyjson" data-pid="${prov.id}" data-kid="${key.id}" title="JSON">${icon('braces', 14)} JSON</button>
        <button class="kab" data-act="editkey" data-pid="${prov.id}" data-kid="${key.id}" title="${esc(t('actions.edit'))}">${icon('pencil', 14)}</button>
        <button class="kab danger" data-act="delkey" data-pid="${prov.id}" data-kid="${key.id}" title="${esc(t('actions.delete'))}">${icon('trash', 14)}</button>
      </div>
    </div></div>
  </article>`;
}
function updateCardState(prov, key, state) {
  const row = document.querySelector(`.keyrow[data-kid="${key.id}"]`);
  if (!row) return;
  row.classList.toggle('testing', state === 'testing');
  row.classList.remove('flash-valid', 'flash-invalid');
  if (state === 'valid') { row.classList.add('flash-valid'); setTimeout(() => row.classList.remove('flash-valid'), 1300); }
  if (state === 'invalid' || state === 'error') { row.classList.add('flash-invalid'); setTimeout(() => row.classList.remove('flash-invalid'), 1300); }
  const dot = row.querySelector('.kr-main .status-dot');
  if (dot) dot.className = `status-dot ${state}`;
  const lat = row.querySelector('.kr-lat');
  if (lat) lat.innerHTML = `${icon('zap', 10)} ${key.latencyMs || '—'}ms`;
  const st = row.querySelector('.kc-status');
  if (st) st.innerHTML = statusRowHTML(key);
  const btns = row.querySelectorAll('[data-act="test"]');
  btns.forEach(btn => { btn.classList.toggle('testing', state === 'testing'); btn.disabled = state === 'testing'; });
  const mb = row.querySelector('.kr-chip');
  if (mb) mb.innerHTML = `${icon('layers', 11)} ${(key.models || []).length || '—'}`;
  const mu = row.querySelector('.mini-usage');
  const newMini = usageBarHTML(key, prov.id, true);
  if (mu && newMini) mu.outerHTML = newMini;
  else if (!mu && newMini) row.querySelector('.kr-main')?.insertAdjacentHTML('beforeend', newMini);
}

/* ---------- provider section ---------- */
const FILTER_MAP = { all: null, valid: ['valid','warn'], invalid: ['invalid','error'], unknown: ['unknown'] };
function keyMatches(key) {
  const f = FILTER_MAP[RT.filter];
  if (f && !f.includes(key.status || 'unknown')) return false;
  const q = RT.search.trim().toLowerCase();
  if (!q) return true;
  if ((key.label || '').toLowerCase().includes(q)) return true;
  if (String(key.value || '').toLowerCase().includes(q)) return true;
  if ((key.models || []).some(m => m.toLowerCase().includes(q))) return true;
  if ((key.notes || '').toLowerCase().includes(q)) return true;
  return false;
}
function provMatches(p) {
  const q = RT.search.trim().toLowerCase();
  if (!q) return true;
  return (p.name || '').toLowerCase().includes(q) || (p.baseUrl || '').toLowerCase().includes(q);
}
function sortKeys(keys) {
  const arr = [...keys];
  switch (RT.sort) {
    case 'name': arr.sort((a,b) => (a.label||'').localeCompare(b.label||'')); break;
    case 'latency': arr.sort((a,b) => (a.latencyMs ?? 1e9) - (b.latencyMs ?? 1e9)); break;
    case 'tested': arr.sort((a,b) => new Date(b.lastTestedAt||0) - new Date(a.lastTestedAt||0)); break;
    default: arr.sort((a,b) => new Date(b.createdAt||0) - new Date(a.createdAt||0));
  }
  return arr;
}
function provSection(p) {
  const preset = PRESETS[p.preset] || PRESETS.custom;
  const color = preset.color;
  const keys = sortKeys(p.keys || []).filter(keyMatches);
  const provShown = provMatches(p);
  if (!keys.length && (!provShown || RT.search.trim())) return '';
  const collapsed = (UI().collapsed || []).includes(p.id);
  const valid = p.keys.filter(k => k.status === 'valid' || k.status === 'warn').length;
  const lat = p.keys.filter(k => k.latencyMs).map(k => k.latencyMs);
  const avg = lat.length ? Math.round(lat.reduce((a,b) => a+b, 0) / lat.length) : null;
  const models = new Set(); p.keys.forEach(k => (k.models || []).forEach(m => models.add(m)));
  return `
  <section class="provider ${collapsed ? 'collapsed' : ''}" data-prov="${p.id}">
    <div class="prov-head" data-act="toggleprov" data-pid="${p.id}" title="${esc(t(collapsed ? 'keys.expand' : 'keys.collapse'))}">
      <span class="prov-chev">${icon('chevron', 16)}</span>
      <span class="provider-mark" style="background:color-mix(in oklab,${color} 22%,transparent);color:${color}">${mark(p.preset, 24)}</span>
      <div class="prov-info">
        <div class="prov-line">
          <span class="provider-name">${esc(p.name)}</span>
          <span class="pm-badge">${icon('key2', 11)} ${esc(t('keys.keyCount', { n: p.keys.length }))}</span>
          <span class="pm-badge" style="color:var(--ok)">${icon('check', 11)} ${valid}</span>
          ${avg != null ? `<span class="pm-badge">${icon('zap', 11)} ${avg}ms</span>` : ''}
          ${models.size ? `<span class="pm-badge">${icon('layers', 11)} ${esc(t('keys.modelCount', { n: models.size }))}</span>` : ''}
          ${notifCount() ? (() => { const n = computeNotifs().filter(x => x.prov.id === p.id).length; return n ? `<span class="pm-badge" style="color:var(--warn)">${icon('bell', 11)} ${n}</span>` : ''; })() : ''}
        </div>
        <button class="provider-url" data-act="copyurl" data-pid="${p.id}" title="${esc(t('prov.copyUrl'))}">
          ${icon('external', 12)}<span class="pu-txt">${esc(p.baseUrl)}</span>${icon('copy', 12)}
        </button>
      </div>
      <div class="prov-acts">
        <button class="kr-btn" data-act="addkey-to" data-pid="${p.id}" title="${esc(t('actions.addKey'))}">${icon('plus', 13)}</button>
        <button class="kr-btn" data-act="testprov" data-pid="${p.id}" title="${esc(t('keys.testProvider'))}">${icon('zap', 13)}</button>
        <button class="kr-btn" data-act="provmenu" data-pid="${p.id}" title="${esc(t('actions.edit'))}">${icon('more', 13)}</button>
      </div>
    </div>
    <div class="keys-wrap"><div class="keys-inner">
      ${keys.map((k, i) => keyRow(p, k, i)).join('')}
      ${!p.keys.length ? `
        <button class="empty-keys" data-act="addkey-to" data-pid="${p.id}">
          ${icon('plus')}<span>${esc(t('keys.noKeys'))}</span>
        </button>` : ''}
    </div></div>
  </section>`;
}

/* ---------- dashboard view ---------- */
function donutHTML(stats) {
  const total = stats.total;
  const r = 52, c = 2 * Math.PI * r;
  const segs = [
    ['valid', stats.valid, 'var(--ok)'],
    ['invalid', stats.invalid, 'var(--bad)'],
    ['warn', stats.warn, 'var(--warn)'],
    ['unknown', Math.max(0, total - stats.valid - stats.invalid - stats.warn), 'var(--idle)'],
  ];
  let acc = 0;
  const circles = segs.filter(s => s[1] > 0).map(([k, n, col]) => {
    const len = n / total * c;
    const el = `<circle cx="75" cy="75" r="${r}" fill="none" stroke="${col}" stroke-width="13" stroke-linecap="round" stroke-dasharray="${Math.max(len - 3, 0.1)} ${c}" stroke-dashoffset="${-acc}"/>`;
    acc += len;
    return el;
  }).join('');
  return `
  <div class="donut-wrap">
    <div class="donut">
      <svg width="150" height="150" viewBox="0 0 150 150">
        <circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--idle-soft)" stroke-width="13"/>
        ${total ? circles : ''}
      </svg>
      <div class="donut-center"><div><div class="dc-val">${total}</div><div class="dc-label">${esc(t('dash.keys'))}</div></div></div>
    </div>
    <div class="donut-legend">
      ${segs.map(([k, n, col]) => `<div class="dl-row"><span class="ss-dot" style="background:${col}"></span>${esc(t('st.' + (k === 'warn' ? 'warn' : k)))}<span class="dl-num">${n}</span></div>`).join('')}
    </div>
  </div>`;
}
function actRow(a) {
  const map = { add:['plus','var(--ok)'], edit:['pencil','var(--accent)'], test:['zap','var(--warn)'], delete:['trash','var(--bad)'],
    migrate:['history','var(--ok)'], provAdd:['folder','var(--accent)'], provDel:['trash','var(--bad)'], copy:['copy','var(--idle)'],
    import:['upload','var(--ok)'], vault:['shield','var(--accent)'] };
  const [ic, col] = map[a.type] || ['info', 'var(--idle)'];
  let msg = '';
  try { msg = t('activity.' + a.type, a); } catch { msg = a.type; }
  return `<div class="act-row">
    <span class="act-ic" style="background:color-mix(in oklab,${col} 16%,transparent);color:${col}">${icon(ic, 14)}</span>
    <span>${esc(msg)}</span>
    <span class="act-time">${esc(relTime(a.t))}</span>
  </div>`;
}
function renderDashboard(main) {
  const keys = S.providers.flatMap(p => p.keys);
  const stats = {
    total: keys.length,
    valid: keys.filter(k => k.status === 'valid').length,
    warn: keys.filter(k => k.status === 'warn').length,
    invalid: keys.filter(k => k.status === 'invalid').length,
  };
  const lats = keys.filter(k => k.latencyMs && (k.status === 'valid' || k.status === 'warn')).map(k => k.latencyMs);
  const avg = lats.length ? Math.round(lats.reduce((a,b) => a+b, 0) / lats.length) : null;
  const h = new Date().getHours();
  const greet = t(h < 5 ? 'dash.hello.night' : h < 12 ? 'dash.hello.morning' : h < 17 ? 'dash.hello.afternoon' : h < 21 ? 'dash.hello.evening' : 'dash.hello.night');
  const today = new Intl.DateTimeFormat(LOC(), { weekday:'long', year:'numeric', month:'long', day:'numeric' }).format(new Date());
  if (!S.providers.length) {
    main.innerHTML = `
    <div class="view">
      <div class="empty-state">
        <div class="es-art">${icon('logo', 120)}</div>
        <h2>${esc(t('dash.empty.title'))}</h2>
        <p>${esc(t('dash.empty.sub'))}</p>
        <div class="es-acts">
          <button class="btn primary" data-act="quick-addkey">${icon('key2', 17)} ${esc(t('dash.empty.start'))}</button>
          <button class="btn" data-act="quick-import">${icon('upload', 17)} ${esc(t('dash.empty.import'))}</button>
        </div>
      </div>
    </div>`;
    return;
  }
  const tiles = [
    ['keys', stats.total, 'var(--accent)', 'key2'],
    ['providers', S.providers.length, '#22d3ee', 'folder'],
    ['valid', stats.valid + stats.warn, 'var(--ok)', 'check'],
    ['avgLatency', avg != null ? avg + 'ms' : '—', 'var(--warn)', 'zap'],
  ];
  main.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div>
        <div class="dash-greet">${esc(greet)}</div>
        <div class="view-sub">${esc(t('dash.sub'))}</div>
      </div>
      <div class="dash-date">${esc(today)}</div>
    </div>
    ${notifCount() ? `
    <button class="notif-banner" data-act="goto-notifs">
      <span class="nb-ic">${icon('bell')}</span>
      <span>${notifCount()} ${esc(t('notif.title'))}</span>
      <span class="nb-txt">${esc(t('notif.sub'))}</span>
      ${icon('chevron', 14)}
    </button>` : ''}
    <div class="stat-grid">
      ${tiles.map(([k, v, col, ic]) => `
        <div class="stat-card">
          <span class="sc-ic" style="background:color-mix(in oklab,${col} 16%,transparent);color:${col}">${icon(ic)}</span>
          <div class="sc-val">${v}</div>
          <div class="sc-label">${esc(t('dash.' + k))}</div>
        </div>`).join('')}
    </div>
    <div class="dash-grid">
      <div class="panel">
        <div class="panel-head">${icon('activity')} ${esc(t('dash.activity'))}</div>
        <div class="panel-body">
          ${S.activity.length ? S.activity.slice(0, 8).map(actRow).join('') : `<div style="padding:18px 0;color:var(--text3);font-size:.82rem">${esc(t('dash.noActivity'))}</div>`}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="panel">
          <div class="panel-head">${icon('shield')} ${esc(t('dash.health'))}</div>
          ${donutHTML(stats)}
        </div>
        <div class="panel">
          <div class="panel-head">${icon('sparkle')} ${esc(t('dash.quick'))}</div>
          <div class="quick-grid">
            <button class="quick-btn" data-act="quick-addkey">${icon('key2')} ${esc(t('dash.q.addKey'))}</button>
            <button class="quick-btn" data-act="quick-addprov">${icon('folder')} ${esc(t('dash.q.addProvider'))}</button>
            <button class="quick-btn" data-act="quick-testall">${icon('zap')} ${esc(t('dash.q.testAll'))}</button>
            <button class="quick-btn" data-act="quick-export">${icon('download')} ${esc(t('dash.q.export'))}</button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

/* ---------- keys view ---------- */
function renderKeys(main) {
  if (!S.providers.length) {
    main.innerHTML = `
    <div class="view">
      <div class="empty-state">
        <div class="es-art">${icon('logo', 120)}</div>
        <h2>${esc(t('dash.empty.title'))}</h2>
        <p>${esc(t('dash.empty.sub'))}</p>
        <div class="es-acts">
          <button class="btn primary" data-act="quick-addkey">${icon('key2', 17)} ${esc(t('dash.empty.start'))}</button>
          <button class="btn" data-act="quick-import">${icon('upload', 17)} ${esc(t('dash.empty.import'))}</button>
        </div>
      </div>
    </div>`;
    return;
  }
  const counts = {
    all: S.providers.reduce((a,p) => a + p.keys.length, 0),
    valid: S.providers.reduce((a,p) => a + p.keys.filter(k => k.status === 'valid' || k.status === 'warn').length, 0),
    invalid: S.providers.reduce((a,p) => a + p.keys.filter(k => k.status === 'invalid' || k.status === 'error').length, 0),
    unknown: S.providers.reduce((a,p) => a + p.keys.filter(k => !k.status || k.status === 'unknown').length, 0),
  };
  const provSort = UI().provSort || 'added';
  const provs = [...S.providers];
  if (provSort === 'name') provs.sort((a,b) => (a.name||'').localeCompare(b.name||''));
  else if (provSort === 'keys') provs.sort((a,b) => b.keys.length - a.keys.length);
  else provs.sort((a,b) => new Date(b.createdAt||0) - new Date(a.createdAt||0));
  const sections = provs.map(provSection).join('');
  main.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div>
        <div class="view-title">${icon('key2', 24)} ${esc(t('keys.title'))}</div>
        <div class="view-sub">${esc(t('keys.sub'))}</div>
      </div>
    </div>
    <div class="keys-toolbar">
      <div class="chipbar">
        ${['all','valid','invalid','unknown'].map(f => `
          <button class="chip ${RT.filter === f ? 'on' : ''}" data-act="filter" data-filter="${f}">
            ${esc(t('keys.filter' + f[0].toUpperCase() + f.slice(1)))}<span class="c-n">${counts[f]}</span>
          </button>`).join('')}
      </div>
      <span class="spacer"></span>
      <div class="sortbox">
        <select class="input" id="provSortSel" title="${esc(t('prov.sort'))}">
          ${[['added','prov.sortAdded'],['name','prov.sortName'],['keys','prov.sortKeys']].map(([v, k]) =>
            `<option value="${v}" ${provSort === v ? 'selected' : ''}>${esc(t(k))}</option>`).join('')}
        </select>
        <select class="input" id="sortSel" title="${esc(t('keys.sort'))}">
          ${[['added','keys.sortAdded'],['name','keys.sortName'],['latency','keys.sortLatency'],['tested','keys.sortTested']].map(([v, k]) =>
            `<option value="${v}" ${RT.sort === v ? 'selected' : ''}>${esc(t(k))}</option>`).join('')}
        </select>
        <button class="btn sm" data-act="collapse-all" title="${esc(t('keys.collapseAll'))}">${icon('collapseAll', 15)}</button>
        <button class="btn sm" data-act="expand-all" title="${esc(t('keys.expandAll'))}">${icon('expandAll', 15)}</button>
        <button class="btn sm primary" data-act="quick-testall" title="${esc(t('actions.testAll'))}">${icon('zap', 15)} ${esc(t('actions.testAll'))}</button>
      </div>
    </div>
    ${sections || `<div class="empty-state"><div class="es-art">${icon('search', 72)}</div><h2>${esc(t('keys.noResults'))}</h2></div>`}
  </div>`;
  const sel = main.querySelector('#sortSel');
  if (sel) sel.addEventListener('change', e => { RT.sort = e.target.value; render(); });
  const psel = main.querySelector('#provSortSel');
  if (psel) psel.addEventListener('change', e => { UI().provSort = e.target.value; persist(); render(); });
}

/* ---------- notifications view ---------- */
function renderNotifs(main) {
  const notifs = computeNotifs();
  const dismissed = (UI().dismissed || []).length;
  main.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div>
        <div class="view-title">${icon('bell', 24)} ${esc(t('notif.title'))}
          ${notifs.length ? `<span class="badge bad">${notifs.length}</span>` : ''}</div>
        <div class="view-sub">${esc(t('notif.sub'))}</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${notifs.length ? `<button class="btn sm" data-act="notif-dismiss-all">${icon('bellOff', 14)} ${esc(t('notif.dismissAll'))}</button>` : ''}
        ${dismissed ? `<button class="btn sm" data-act="notif-clear-dismissed">${icon('refresh', 14)} ${esc(t('notif.clearDismissed'))} (${dismissed})</button>` : ''}
      </div>
    </div>
    <div class="notif-list">
      ${notifs.length ? notifs.map(n => `
        <div class="notif-card ${n.level}">
          <span class="nf-ic">${icon(n.icon)}</span>
          <div class="nf-body">
            <div class="nf-msg">${esc(n.msg)}</div>
            <div class="nf-sub">${icon('folder', 11)} ${esc(n.prov.name)} · ${icon('key2', 11)} ${esc(n.key.label || '—')}</div>
          </div>
          <div class="nf-acts">
            ${n.key.usage ? `<button class="btn sm" data-act="usage" data-pid="${n.prov.id}" data-kid="${n.key.id}">${icon('gauge', 14)} ${esc(t('notif.manageUsage'))}</button>` : ''}
            <button class="btn sm" data-act="test" data-pid="${n.prov.id}" data-kid="${n.key.id}">${icon('zap', 14)} ${esc(t('notif.testKey'))}</button>
            <button class="kr-btn" data-act="notif-dismiss" data-nid="${esc(n.id)}" title="${esc(t('notif.dismiss'))}">${icon('x', 13)}</button>
          </div>
        </div>`).join('')
      : `<div class="empty-state"><div class="es-art">${icon('inbox', 64)}</div><h2>${esc(t('notif.empty'))}</h2></div>`}
    </div>
  </div>`;
}

/* ---------- settings view ---------- */
function renderSettings(main) {
  const st = S.settings;
  const accents = ['#6d5cff','#6366f1','#3b82f6','#06b6d4','#14b8a6','#22c55e','#eab308','#f59e0b','#f43f5e','#ec4899'];
  const seg = (active, options) => `<div class="seg">${options.map(([v, lbl]) => `<button class="${active === v ? 'on' : ''}" data-seg="${v}">${lbl}</button>`).join('')}</div>`;
  main.innerHTML = `
  <div class="view">
    <div class="view-head">
      <div>
        <div class="view-title">${icon('settings', 24)} ${esc(t('set.title'))}</div>
        <div class="view-sub">${esc(t('set.sub'))}</div>
      </div>
    </div>
    <div class="settings-grid">
      <div class="set-card">
        <div class="set-head"><span class="sh-ic">${icon('palette')}</span>${esc(t('set.appearance'))}</div>
        <div class="set-body">
          <div class="set-row">
            <div class="sr-info"><div class="sr-title">${esc(t('set.theme'))}</div></div>
            ${seg(st.theme, [['dark', t('set.theme.d')],['light', t('set.theme.l')],['auto', t('set.theme.a')]])}
          </div>
          <div class="set-row">
            <div class="sr-info"><div class="sr-title">${esc(t('set.accent'))}</div></div>
            <div class="swatches">
              ${accents.map(a => `<button class="swatch ${st.accent === a ? 'on' : ''}" data-accent="${a}" style="background:${a}" title="${a}"></button>`).join('')}
              <button class="swatch sw-custom ${accents.includes(st.accent) ? '' : 'on'}" data-act="custom-accent" title="${esc(t('set.accent.custom'))}">${icon('sparkle', 13)}</button>
              <input type="color" class="color-in" id="accentPick" value="${esc(st.accent)}" title="${esc(t('set.accent.custom'))}"/>
            </div>
          </div>
          <div class="set-row">
            <div class="sr-info"><div class="sr-title">${esc(t('set.zoom'))}</div></div>
            <div class="input-range" style="flex:1;max-width:280px">
              <input type="range" id="zoomRange" min="0.85" max="1.2" step="0.05" value="${st.zoom}"/>
              <output>${Math.round(st.zoom * 100)}%</output>
            </div>
          </div>
          <div class="set-row">
            <div class="sr-info"><div class="sr-title">${esc(t('set.motion'))}</div></div>
            ${seg(st.motion ? 'on' : 'off', [['on', t('set.motion.on')],['off', t('set.motion.off')]])}
          </div>
        </div>
      </div>
      <div class="set-card">
        <div class="set-head"><span class="sh-ic">${icon('globe')}</span>${esc(t('set.language'))}</div>
        <div class="set-body">
          <div class="set-row">
            <div class="sr-info"><div class="sr-title">${esc(t('set.language'))}</div><div class="sr-sub">${t('app.tagline')}</div></div>
            ${seg(st.lang, [['fa', t('set.lang.fa')],['en', t('set.lang.en')]])}
          </div>
        </div>
      </div>
      <div class="set-card">
        <div class="set-head"><span class="sh-ic">${icon('shield')}</span>${esc(t('set.security'))}</div>
        <div class="set-body">
          <div class="set-row">
            <div class="sr-info">
              <div class="sr-title">${esc(t('set.vault'))} <span class="badge ${st.vaultOn ? 'ok' : 'idle'}">${esc(t(st.vaultOn ? 'set.vault.enabled' : 'set.vault.disabled'))}</span></div>
              <div class="sr-sub">${esc(t('set.vault.sub'))}</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${st.vaultOn ? `
                <button class="btn sm" data-act="vault-change">${icon('pencil', 14)} ${esc(t('set.vault.change'))}</button>
                <button class="btn sm danger" data-act="vault-off">${icon('unlock', 14)} ${esc(t('set.vault.off'))}</button>
                <button class="btn sm" data-act="lock-now">${icon('lock', 14)} ${esc(t('set.lockNow'))}</button>
              ` : `<button class="btn sm primary" data-act="vault-on">${icon('lock', 14)} ${esc(t('set.vault.on'))}</button>`}
            </div>
          </div>
          ${st.vaultOn ? `
          <div class="set-row">
            <div class="sr-info"><div class="sr-title">${esc(t('set.autoLock'))}</div><div class="sr-sub">${esc(t('set.autoLock.sub'))}</div></div>
            <label class="check-row"><input type="checkbox" id="autoLockChk" ${st.autoLock ? 'checked' : ''}/> ${esc(t('set.autoLock'))}</label>
          </div>` : ''}
        </div>
      </div>
      <div class="set-card">
        <div class="set-head"><span class="sh-ic">${icon('folder')}</span>${esc(t('set.data'))}</div>
        <div class="set-body">
          ${NATIVE ? `
          <div class="set-row">
            <div class="sr-info"><div class="sr-title">${esc(t('set.dataPath'))}</div><div class="sr-sub mono ltr" style="word-break:break-all">${esc(RT.dataPath || 'data.json')}</div></div>
            <button class="btn sm" data-act="open-folder">${icon('external', 14)} ${esc(t('set.openFolder'))}</button>
          </div>` : ''}
          <div class="set-row">
            <div class="sr-info"><div class="sr-title">${esc(t('set.backup'))}</div><div class="sr-sub">${esc(t('set.backup.sub'))}</div></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn sm" data-act="export-json">${icon('braces', 14)} ${esc(t('set.export'))}</button>
              <button class="btn sm" data-act="export-env">${icon('filetext', 14)} ${esc(t('set.exportEnv'))}</button>
              <button class="btn sm" data-act="import-data">${icon('upload', 14)} ${esc(t('set.import'))}</button>
            </div>
          </div>
          <div class="set-row">
            <div class="sr-info"><div class="sr-title" style="color:var(--bad)">${esc(t('set.reset'))}</div><div class="sr-sub">${esc(t('set.reset.sub'))}</div></div>
            <button class="btn sm danger" data-act="reset-all">${icon('trash', 14)} ${esc(t('set.reset'))}</button>
          </div>
        </div>
      </div>
      <div class="set-card">
        <div class="set-head"><span class="sh-ic">${icon('command')}</span>${esc(t('set.shortcuts'))}</div>
        <div class="set-body">
          ${[['Ctrl + K', 'set.shortcuts.desc'],['Ctrl + F', 'set.shortcuts.search'],['Ctrl + B', 'sidebar.collapse'],['Ctrl + Shift + T', 'set.shortcuts.testAll'],['1 · 2 · 3 · 4', 'set.shortcuts.views'],['Esc', 'set.shortcuts.esc']].map(([k, tk]) =>
            `<div class="kbd-row"><span>${esc(t(tk))}</span><span class="kbd">${k}</span></div>`).join('')}
        </div>
      </div>
      <div class="set-card">
        <div class="set-head"><span class="sh-ic">${icon('info')}</span>${esc(t('set.about'))}</div>
        <div class="set-body">
          <div class="set-row" style="gap:10px">
            <span style="flex:none">${icon('logo', 54)}</span>
            <div>
              <div class="sr-title">API Pad <span class="badge idle">v${APP_VERSION}</span></div>
              <div class="sr-sub">${esc(t('set.about.body'))}</div>
              ${NATIVE ? `<div class="sr-sub" style="margin-top:4px">${esc(t('set.about.portable'))}</div>` : ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
  /* settings events */
  main.querySelectorAll('[data-seg]').forEach(btn => btn.addEventListener('click', () => {
    const v = btn.dataset.seg;
    if (['dark','light','auto'].includes(v)) S.settings.theme = v;
    else if (v === 'on' || v === 'off') S.settings.motion = v === 'on';
    else if (v === 'fa' || v === 'en') { S.settings.lang = v; }
    applyAppearance(); persist(); render();
  }));
  main.querySelectorAll('[data-accent]').forEach(btn => btn.addEventListener('click', () => {
    S.settings.accent = btn.dataset.accent; applyAppearance(); persist(); render();
  }));
  main.querySelector('#accentPick')?.addEventListener('input', e => {
    S.settings.accent = e.target.value; applyAppearance(); persist();
  });
  main.querySelector('#zoomRange')?.addEventListener('input', e => {
    S.settings.zoom = parseFloat(e.target.value);
    e.target.closest('.input-range').querySelector('output').textContent = Math.round(S.settings.zoom * 100) + '%';
    applyAppearance(); persist();
  });
  main.querySelector('#autoLockChk')?.addEventListener('change', e => {
    S.settings.autoLock = e.target.checked; persist(); resetIdle();
  });
}

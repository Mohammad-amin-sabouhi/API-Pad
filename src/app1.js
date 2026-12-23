/* ============ API Pad — core (state, storage, vault, testing) ============ */
(() => {
'use strict';

/* ---------- tiny helpers ---------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const uid = () => (crypto.randomUUID ? crypto.randomUUID().replace(/-/g,'').slice(0,16) : Date.now().toString(36) + Math.random().toString(36).slice(2,10));
const nowISO = () => new Date().toISOString();
const debounce = (fn, ms) => { let h; return (...a) => { clearTimeout(h); h = setTimeout(() => fn(...a), ms); }; };

/* ---------- runtime state ---------- */
const APP_VERSION = '2.2.0';
const NATIVE = typeof padLoad === 'function';
const STORE_KEY = 'apipad.data.v2';
const VAULT_ITER = 150000;

const DEFAULT_SETTINGS = { lang:'fa', theme:'dark', accent:'#6d5cff', zoom:1, motion:true, vaultOn:false, autoLock:false,
  ui: { sidebar:'full', collapsed:[], dismissed:[], provSort:'added' } };
let S = { version:2, settings:{...DEFAULT_SETTINGS}, providers:[], activity:[], vault:null };
const RT = {
  view:'dashboard', search:'', filter:'all', sort:'added',
  locked:false, demo:false, saving:false, saveErr:false, migrated:false,
  revealed:new Set(), pass:null, vaultKey:null, testing:new Set(),
  expandedKeys:new Set(), paletteSel:0, paletteItems:[], importInput:null,
};
const UI = () => (S.settings.ui = S.settings.ui || { sidebar:'full', collapsed:[], dismissed:[], provSort:'added' });

/* ---------- base64 utils ---------- */
const b64e = bytes => { let s=''; const u=new Uint8Array(bytes); for (let i=0;i<u.length;i++) s+=String.fromCharCode(u[i]); return btoa(s); };
const b64d = str => { const s = atob(str); const u = new Uint8Array(s.length); for (let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u; };

/* ---------- storage bridge ---------- */
function freshState() {
  return { version:2, settings:{...DEFAULT_SETTINGS}, providers:[], activity:[], vault:null };
}
function parseModelsStr(str) {
  if (!str) return [];
  if (Array.isArray(str)) return str.filter(Boolean).map(String);
  return String(str).split(/[\n,]/).map(x => x.trim()).filter(Boolean);
}
function migrateV1(parsed) {
  const list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.keys) ? parsed.keys : []);
  const providers = [];
  let n = 0;
  for (const k of list) {
    if (!k || !k.apiKey) continue;
    const preset = guessPreset(k.baseUrl || '');
    const p = PRESETS[preset];
    const created = k.createdAt ? new Date(Number(k.createdAt) || k.createdAt) : new Date();
    const iso = (!isNaN(created) ? created : new Date()).toISOString();
    providers.push({
      id: uid(), name: k.name || p.name, preset,
      baseUrl: k.baseUrl || p.baseUrl, auth: p.auth, notes: k.description || '',
      createdAt: iso, editedAt: iso,
      keys: [{
        id: uid(), label: t('keys.default'), value: k.apiKey,
        status:'unknown', lastTestedAt:null, latencyMs:null, history:[],
        models: parseModelsStr(k.models), isDefault:true, notes:'', createdAt:iso, editedAt:iso,
      }],
    });
    n++;
  }
  const st = freshState();
  st.providers = providers;
  if (n) st.activity.push({ t: nowISO(), type:'migrate', n });
  return st;
}
async function loadState() {
  let raw = null;
  try { raw = NATIVE ? await padLoad() : localStorage.getItem(STORE_KEY); } catch { raw = null; }
  if (raw && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      const isV1 = Array.isArray(parsed) || (parsed && Array.isArray(parsed.keys));
      const st = isV1 ? migrateV1(parsed) : parsed;
      if (st && st.version === 2) {
        S = st;
        S.settings = { ...DEFAULT_SETTINGS, ...(S.settings||{}) };
        S.settings.ui = { ...DEFAULT_SETTINGS.ui, ...(S.settings.ui || {}) };
        S.providers = S.providers || []; S.activity = S.activity || []; S.vault = S.vault || null;
        for (const p of S.providers) for (const k of p.keys) {
          k.usage = k.usage || null;
          k.models = k.models || [];
          k.history = k.history || [];
        }
        if (isV1) RT.migrated = true;
        if (S.vault && S.vault.ct) { RT.locked = true; }
        return;
      }
      if (st && Array.isArray(st.providers)) { S = st; S.settings = {...DEFAULT_SETTINGS, ...(S.settings||{})}; S.settings.ui = { ...DEFAULT_SETTINGS.ui, ...(S.settings.ui || {}) }; return; }
    } catch (e) { console.warn('bad data', e); }
  }
  S = freshState();
}
async function doSave() {
  if (RT.demo) { setSaveStatus('saved'); return; }
  RT.saving = true; setSaveStatus('saving');
  try {
    const obj = { app:'apipad', version:2, updatedAt: nowISO(), settings: S.settings, vault: S.vault, providers: S.providers, activity: S.activity };
    if (S.vault && !RT.locked && RT.vaultKey) {
      obj.vault = { salt: S.vault.salt, iter: VAULT_ITER, ct: await vaultSeal(RT.vaultKey, { providers: S.providers, activity: S.activity }) };
      obj.providers = []; obj.activity = [];
      S.vault = obj.vault;
    }
    const raw = JSON.stringify(obj, null, 2);
    if (NATIVE) {
      const r = await padSave(raw);
      if (!r || !r.ok) throw new Error((r && r.err) || 'write error');
    } else {
      localStorage.setItem(STORE_KEY, raw);
    }
    RT.saveErr = false;
  } catch (e) {
    RT.saveErr = true; console.warn(e);
  }
  RT.saving = false;
  setSaveStatus(RT.saveErr ? 'err' : 'saved');
}
const persist = debounce(doSave, 600);

/* ---------- vault (AES-256-GCM + PBKDF2) ---------- */
async function deriveVaultKey(pass, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name:'PBKDF2', salt, iterations: VAULT_ITER, hash:'SHA-256' }, base, { name:'AES-GCM', length:256 }, false, ['encrypt','decrypt']);
}
async function vaultSeal(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name:'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
  const out = new Uint8Array(iv.length + ct.byteLength);
  out.set(iv); out.set(new Uint8Array(ct), iv.length);
  return b64e(out);
}
async function vaultOpen(key, b64) {
  const data = b64d(b64);
  const iv = data.slice(0, 12); const ct = data.slice(12);
  const pt = await crypto.subtle.decrypt({ name:'AES-GCM', iv }, key, ct);
  return JSON.parse(new TextDecoder().decode(pt));
}
async function enableVault(pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveVaultKey(pass, salt);
  S.vault = { salt: b64e(salt), iter: VAULT_ITER, ct: '' };
  RT.vaultKey = key; RT.pass = pass; RT.locked = false;
  S.settings.vaultOn = true;
  pushActivity('vault', {});
  await doSave(); render();
}
async function disableVault() {
  S.vault = null; RT.vaultKey = null; RT.pass = null; RT.locked = false;
  S.settings.vaultOn = false;
  await doSave(); render();
}
function lockNow() {
  if (!S.vault || !S.settings.vaultOn) return;
  S.providers = []; S.activity = []; RT.vaultKey = null; RT.pass = null;
  RT.locked = true; RT.revealed.clear();
  showUnlock(); render();
}
async function tryUnlock(pass) {
  try {
    const key = await deriveVaultKey(pass, b64d(S.vault.salt));
    const data = await vaultOpen(key, S.vault.ct);
    S.providers = data.providers || []; S.activity = data.activity || [];
    RT.vaultKey = key; RT.pass = pass; RT.locked = false;
    hideUnlock(); render();
    return true;
  } catch { return false; }
}

/* ---------- auto-lock ---------- */
let idleTimer = null;
const resetIdle = () => {
  if (!S.settings.vaultOn || !S.settings.autoLock) return;
  clearTimeout(idleTimer);
  idleTimer = setTimeout(lockNow, 5*60*1000);
};
['pointermove','keydown','pointerdown'].forEach(ev => window.addEventListener(ev, resetIdle, { passive:true }));

/* ---------- appearance ---------- */
function hexLum(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return 0;
  const n = parseInt(m[1], 16);
  const f = c => { c/=255; return c<=.03928 ? c/12.92 : Math.pow((c+.055)/1.055, 2.4); };
  return .2126*f((n>>16)&255) + .7152*f((n>>8)&255) + .0722*f(n&255);
}
function applyAppearance() {
  const st = S.settings;
  let theme = st.theme;
  if (theme === 'auto') theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.motion = st.motion ? 'on' : 'off';
  root.lang = st.lang;
  root.dir = st.lang === 'fa' ? 'rtl' : 'ltr';
  root.style.setProperty('--accent', st.accent || '#6d5cff');
  root.style.setProperty('--on-accent', hexLum(st.accent) > .55 ? '#0d1020' : '#ffffff');
  root.style.fontSize = Math.round(16 * (st.zoom || 1)) + 'px';
}
matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (S.settings.theme === 'auto') applyAppearance(); });

/* ---------- dates ---------- */
const LOC = () => LOCALES[S.settings.lang] || 'fa-IR';
function fmtDate(iso) {
  if (!iso) return t('common.none');
  try { return new Intl.DateTimeFormat(LOC(), { year:'numeric', month:'short', day:'numeric' }).format(new Date(iso)); } catch { return ''; }
}
function relTime(iso) {
  if (!iso) return '';
  const d = Date.now() - new Date(iso).getTime();
  if (d < 60e3) return t('date.now');
  if (d < 3600e3) return t('date.min', { n: Math.max(1, Math.floor(d/60e3)) });
  if (d < 86400e3) return t('date.hour', { n: Math.floor(d/3600e3) });
  if (d < 30*86400e3) return t('date.day', { n: Math.floor(d/86400e3) });
  return fmtDate(iso);
}

/* ---------- copy ---------- */
async function copyText(txt) {
  if (!txt) return false;
  try { await navigator.clipboard.writeText(txt); return true; }
  catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0;top:-999px';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove(); return ok;
    } catch { return false; }
  }
}
function envSlug(name) {
  const s = String(name||'').toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return s || 'API';
}
function fmtEnv(prov, key) {
  const slug = envSlug(prov.name) + (key.label ? '_' + envSlug(key.label) : '');
  return `${slug}_API_KEY=${key.value}\n${slug}_BASE_URL=${prov.baseUrl}`;
}
function joinUrl(base, path) {
  const b = String(base||'').replace(/\/+$/, '');
  return /\/v1\w*$/.test(b) ? `${b}/${path}` : `${b}/v1/${path}`;
}
function fmtCurl(prov, key) {
  const model = (key.models && key.models[0]) ? key.models[0].replace(/^models\//,'') : 'MODEL_NAME';
  const kv = esc(model);
  if (prov.auth === 'query') {
    return `curl "${joinUrl(prov.baseUrl,'models')}/${kv}:generateContent?key=${key.value}" \\\n  -H "Content-Type: application/json" \\\n  -d '{"contents":[{"parts":[{"text":"Hello"}]}]}'`;
  }
  if (prov.auth === 'xapikey') {
    return `curl "${joinUrl(prov.baseUrl,'messages')}" \\\n  -H "x-api-key: ${key.value}" \\\n  -H "anthropic-version: 2023-06-26" \\\n  -H "Content-Type: application/json" \\\n  -d '{"model":"${model}","max_tokens":32,"messages":[{"role":"user","content":"Hello"}]}'`;
  }
  return `curl "${joinUrl(prov.baseUrl,'chat/completions')}" \\\n  -H "Authorization: Bearer ${key.value}" \\\n  -H "Content-Type: application/json" \\\n  -d '{"model":"${model}","messages":[{"role":"user","content":"Hello"}]}'`;
}
function fmtJson(prov, key) {
  return JSON.stringify({ provider: prov.name, baseUrl: prov.baseUrl, apiKey: key.value, models: key.models || [] }, null, 2);
}

/* ---------- testing engine ---------- */
function buildTestReq(prov, key) {
  const base = String(prov.baseUrl||'').replace(/\/+$/, '');
  const headers = {};
  let url;
  if (prov.auth === 'query') {
    url = /v1beta$/.test(base) ? `${base}/models?key=${encodeURIComponent(key.value)}` : `${base}/v1beta/models?key=${encodeURIComponent(key.value)}`;
  } else if (prov.auth === 'xapikey') {
    url = joinUrl(base, 'models');
    headers['x-api-key'] = key.value;
    headers['anthropic-version'] = '2023-06-26';
    if (!NATIVE) headers['anthropic-dangerous-direct-browser-access'] = 'true';
  } else if (prov.auth === 'none') {
    url = joinUrl(base, 'models');
  } else {
    url = joinUrl(base, 'models');
    headers['Authorization'] = `Bearer ${key.value}`;
  }
  return { url, headers };
}
async function runHttp(url, headers) {
  if (NATIVE) {
    let r = null;
    try { r = await padHttp(url, headers, ''); } catch (e) { return { status:0, ok:false, latencyMs:0, body:'', err:String(e && e.message || e) }; }
    return { status: r.status||0, ok: !!r.ok, latencyMs: r.latencyMs|0, body: r.body||'', err: r.err||'' };
  }
  const t0 = performance.now();
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(url, { headers, signal: ctrl.signal, mode:'cors' });
    const body = (await res.text()).slice(0, 65536);
    return { status: res.status, ok: res.ok, latencyMs: Math.round(performance.now()-t0), body, err:'' };
  } catch (e) {
    return { status:0, ok:false, latencyMs:0, body:'', err: (e && e.name === 'AbortError') ? 'timeout' : String((e && e.message) || e) };
  } finally { clearTimeout(to); }
}
function parseModels(body) {
  try {
    const j = JSON.parse(body);
    let arr = null;
    if (Array.isArray(j)) arr = j;
    else if (j && Array.isArray(j.data)) arr = j.data;
    else if (j && Array.isArray(j.models)) arr = j.models;
    if (!arr) return [];
    return arr.map(x => typeof x === 'string' ? x : (x && (x.id || x.name) || ''))
      .filter(Boolean).map(s => String(s).replace(/^models\//,'')).slice(0, 400);
  } catch { return []; }
}
async function testKey(provId, keyId, opts = {}) {
  const prov = S.providers.find(p => p.id === provId); if (!prov) return null;
  const key = prov.keys.find(k => k.id === keyId); if (!key) return null;
  RT.testing.add(keyId);
  updateCardState(prov, key, 'testing');
  const { url, headers } = buildTestReq(prov, key);
  const r = await runHttp(url, headers);
  const models = parseModels(r.body);
  let status;
  if (r.err) status = 'error';
  else if (r.status === 401 || r.status === 403) status = 'invalid';
  else if (r.status === 429) status = 'warn';
  else if (r.ok) status = 'valid';
  else status = 'error';
  key.status = status;
  key.lastTestedAt = nowISO();
  if (status === 'valid' || status === 'warn') {
    key.latencyMs = r.latencyMs || null;
    key.history = [...(key.history||[]), r.latencyMs || 0].filter(x => x > 0).slice(-10);
  } else { key.latencyMs = null; }
  if (models.length) key.models = models;
  RT.testing.delete(keyId);
  pushActivity('test', { label: key.label || prov.name });
  updateCardState(prov, key, status, r);
  if (!opts.silent) {
    if (status === 'valid') toast(t('test.ok', { ms: r.latencyMs }), { type:'ok', icon:'check' });
    else if (status === 'invalid') toast(t('test.bad'), { type:'bad', icon:'x' });
    else if (status === 'warn') toast(t('test.warn'), { type:'info', icon:'alert' });
    else {
      const hint = (!NATIVE && /fetch|network|timeout/i.test(r.err||'')) ? t('test.corsHint') : '';
      toast(t('test.err') + (r.err ? ` — ${r.err}` : '') + (hint ? `\n${hint}` : ''), { type:'bad', icon:'alert', timeout: 4200 });
    }
  }
  persist();
  renderChrome();
  return { status, models, res: r };
}
async function testAll() {
  const jobs = [];
  for (const p of S.providers) for (const k of p.keys) if (k.value) jobs.push([p, k]);
  if (!jobs.length) { toast(t('dash.empty.sub'), { type:'info', icon:'info' }); return; }
  const progressToast = toast(t('test.progress', { done: 0, total: jobs.length }), { type:'info', icon:'zap', timeout: 0, progress: { done: 0, total: jobs.length } });
  let done = 0, ok = 0, bad = 0;
  const worker = async () => {
    while (jobs.length) {
      const [p, k] = jobs.shift();
      const res = await testKey(p.id, k.id, { silent:true });
      done++;
      if (res && (res.status === 'valid' || res.status === 'warn')) ok++; else bad++;
      updateProgressToast(progressToast, done, ok, bad, jobs.length + done);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  toast(t('test.done', { ok, bad }), { type: bad && !ok ? 'bad' : 'ok', icon: bad && !ok ? 'alert' : 'check', timeout: 4200 });
  render();
}

/* ---------- activity log ---------- */
function pushActivity(type, params = {}) {
  S.activity.unshift({ t: nowISO(), type, ...params });
  if (S.activity.length > 80) S.activity.length = 80;
}

/* ---------- usage / credit tracking ---------- */
const USAGE_WARN = 80, USAGE_CRIT = 95, EXPIRY_WARN_DAYS = 14, EXPIRY_CRIT_DAYS = 3;
function usageInfo(key) {
  const u = key.usage;
  if (!u || (!u.limit && !u.used && !u.expiresAt)) return null;
  const limit = Number(u.limit) || null;
  const used = Number(u.used) || 0;
  const pct = (limit && limit > 0) ? Math.min(100, Math.round(used / limit * 100)) : null;
  let daysLeft = null;
  if (u.expiresAt) {
    const ms = new Date(u.expiresAt + (String(u.expiresAt).length === 10 ? 'T23:59:59' : '')).getTime() - Date.now();
    daysLeft = Math.ceil(ms / 86400000);
  }
  const level = pct == null ? (daysLeft != null ? (daysLeft < 0 ? 'bad' : daysLeft <= EXPIRY_CRIT_DAYS ? 'bad' : daysLeft <= EXPIRY_WARN_DAYS ? 'warn' : 'ok') : 'ok')
    : (pct >= 100 ? 'bad' : pct >= USAGE_CRIT ? 'bad' : pct >= USAGE_WARN ? 'warn' : 'ok');
  if (daysLeft != null && daysLeft < 0) level === 'ok' && (level = 'bad');
  const unit = u.unit || 'credit';
  return { limit, used, pct, daysLeft, level, unit };
}
function fmtNum(n) {
  try { return new Intl.NumberFormat(LOC()).format(n); } catch { return String(n); }
}
function usageBarHTML(key, pid, mini) {
  const u = usageInfo(key);
  if (!u) return '';
  if (mini) {
    if (u.pct == null && u.daysLeft == null) return '';
    const pct = u.pct != null ? u.pct : (u.daysLeft < 0 ? 100 : Math.max(4, 100 - Math.min(100, Math.max(0, u.daysLeft) / 30 * 100)));
    return `<span class="mini-usage ${u.level}" title="${esc(t('usage.pct', { p: u.pct != null ? u.pct : '—' }))}${u.daysLeft != null ? ' · ' + esc(t('notif.daysLeft', { n: u.daysLeft })) : ''}"><i style="width:${Math.max(4, pct)}%"></i></span>`;
  }
  const remaining = u.limit != null && u.limit > 0 ? Math.max(0, u.limit - u.used) : null;
  const parts = [];
  if (u.pct != null) parts.push(`<b>${u.pct}٪</b>`);
  if (u.limit != null) parts.push(esc(t('usage.remaining', { v: fmtNum(remaining), unit: t('usage.unit.' + u.unit) })));
  if (u.daysLeft != null) parts.push(u.daysLeft < 0 ? esc(t('notif.expired', { label: '' })) : esc(t('notif.daysLeft', { n: u.daysLeft })));
  return `
  <div class="usage-row">
    <span class="ur-ic">${icon('gauge', 13)}</span>
    <div class="usage-bar ${u.level}"><i style="width:${u.pct != null ? Math.max(3, u.pct) : (u.daysLeft != null && u.daysLeft < 0 ? 100 : 8)}%"></i></div>
    <span class="ur-txt">${parts.join(' · ')}</span>
    <button class="kab" data-act="usage" data-pid="${pid}" data-kid="${key.id}" title="${esc(t('usage.setUsage'))}">${icon('wallet', 13)}</button>
  </div>`;
}

/* ---------- notifications (derived from state) ---------- */
function computeNotifs() {
  const out = [];
  if (RT.locked) return out;
  for (const p of S.providers) for (const k of p.keys) {
    const u = usageInfo(k);
    if (u) {
      if (u.pct != null && u.pct >= 100) out.push({ id: `${k.id}:quota-done`, level: 'bad', icon: 'gauge', prov: p, key: k, msg: t('notif.quotaDone', { label: k.label }) });
      else if (u.pct != null && u.pct >= USAGE_CRIT) out.push({ id: `${k.id}:quota-crit`, level: 'bad', icon: 'gauge', prov: p, key: k, msg: t('notif.quotaCritical', { label: k.label, p: u.pct }) });
      else if (u.pct != null && u.pct >= USAGE_WARN) out.push({ id: `${k.id}:quota-warn`, level: 'warn', icon: 'gauge', prov: p, key: k, msg: t('notif.quotaWarn', { label: k.label, p: u.pct }) });
      if (u.daysLeft != null && u.daysLeft < 0) out.push({ id: `${k.id}:expired`, level: 'bad', icon: 'calendar', prov: p, key: k, msg: t('notif.expired', { label: k.label }) });
      else if (u.daysLeft != null && u.daysLeft <= EXPIRY_CRIT_DAYS) out.push({ id: `${k.id}:expiry-crit`, level: 'bad', icon: 'calendar', prov: p, key: k, msg: t('notif.expiryCritical', { label: k.label, d: u.daysLeft }) });
      else if (u.daysLeft != null && u.daysLeft <= EXPIRY_WARN_DAYS) out.push({ id: `${k.id}:expiry-warn`, level: 'warn', icon: 'calendar', prov: p, key: k, msg: t('notif.expiryWarn', { label: k.label, d: u.daysLeft }) });
    }
    if (k.status === 'invalid') out.push({ id: `${k.id}:invalid`, level: 'bad', icon: 'alert', prov: p, key: k, msg: t('notif.invalid', { label: k.label }) });
  }
  const dismissed = new Set(UI().dismissed || []);
  return out.filter(n => !dismissed.has(n.id));
}
function notifCount() { return computeNotifs().length; }

/* ---------- statusbar / chrome ---------- */
function setSaveStatus(st) {
  const el = $('#stSave'); if (!el) return;
  el.classList.toggle('saving', st === 'saving');
  el.classList.toggle('err', st === 'err');
  el.innerHTML = `<span class="st-save-dot"></span>` + esc(t(st === 'saving' ? 'status.saving' : st === 'err' ? 'status.saveErr' : 'status.saved'));
}
function renderChrome() {
  const nKeys = S.providers.reduce((a,p) => a + p.keys.length, 0);
  const nProv = S.providers.length;
  $('#stMode').innerHTML = `${icon(NATIVE ? 'shield' : 'globe', 12)} ${esc(t(RT.demo ? 'status.demo' : NATIVE ? 'status.native' : 'status.browser'))}`;
  $('#stCounts').textContent = `${nKeys} ${t('status.keys')} · ${nProv} ${t('status.providers')}`;
  $('#stCounts').className = 'st-item' + (nKeys ? '' : ' hide-sm');
  $('#brandVer').textContent = 'v' + APP_VERSION;
  $('#btnLock').hidden = !(S.settings.vaultOn && !RT.locked);
  const themeBtn = $('#btnTheme');
  if (themeBtn && !themeBtn.innerHTML.trim()) themeBtn.innerHTML = icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon');
  const langBtn = $('#btnLang');
  if (langBtn && !langBtn.innerHTML.trim()) langBtn.innerHTML = icon('globe');
  const lockBtn = $('#btnLock');
  if (lockBtn && !lockBtn.innerHTML.trim()) lockBtn.innerHTML = icon('lock');
  const sideBtn = $('#btnSidebar');
  if (sideBtn && !sideBtn.querySelector('svg')) sideBtn.innerHTML = icon('panel');
  const palBtn = $('#btnPalette');
  if (palBtn && !palBtn.querySelector('svg')) palBtn.innerHTML = icon('command');
  const bellBtn = $('#btnBell');
  if (bellBtn) {
    bellBtn.innerHTML = `${icon('bell')}<span class="bell-badge" id="bellBadge" hidden></span>`;
    const n = notifCount();
    const bb = bellBtn.querySelector('.bell-badge');
    bb.textContent = n > 9 ? '9+' : String(n);
    bb.hidden = !n;
  }
  const navBadge = $('#navNotifBadge');
  if (navBadge) {
    const n = notifCount();
    navBadge.textContent = n > 9 ? '9+' : String(n);
    navBadge.hidden = !n;
  }
  const stats = $('#sideStats');
  const nValid = S.providers.reduce((a,p) => a + p.keys.filter(k => k.status === 'valid' || k.status === 'warn').length, 0);
  const nInvalid = S.providers.reduce((a,p) => a + p.keys.filter(k => k.status === 'invalid').length, 0);
  stats.innerHTML = `
    <div class="ss-row"><span class="ss-dot" style="background:var(--ok)"></span>${esc(t('dash.valid'))}<span class="ss-num">${nValid}</span></div>
    <div class="ss-row"><span class="ss-dot" style="background:var(--bad)"></span>${esc(t('st.invalid'))}<span class="ss-num">${nInvalid}</span></div>
    <div class="ss-row"><span class="ss-dot" style="background:var(--idle)"></span>${esc(t('st.unknown'))}<span class="ss-num">${nKeys - nValid - nInvalid}</span></div>`;
  setSaveStatus(RT.saveErr ? 'err' : RT.saving ? 'saving' : 'saved');
}

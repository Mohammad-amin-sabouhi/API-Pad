/* ============ API Pad — modals, palette, events, init ============ */

/* ---------- provider modal ---------- */
function openProviderModal(prov) {
  const isNew = !prov;
  const data = prov || { name:'', baseUrl:'', preset:'custom', notes:'' };
  let presetSel = data.preset || 'custom';
  const b = openModal(`
    <div class="modal-head">
      <span class="mh-ic">${icon(prov ? 'pencil' : 'folder')}</span>
      <div><div class="modal-title">${esc(t(prov ? 'prov.title.edit' : 'prov.title.new'))}</div><div class="modal-sub">${esc(t('prov.sub'))}</div></div>
      <button class="icon-btn modal-x" data-close>${icon('x')}</button>
    </div>
    <div class="modal-body">
      <div class="form-group">
        <div class="field-label">${icon('sparkle', 13)} ${esc(t('prov.preset'))}</div>
        <div class="preset-grid" id="presetGrid">
          ${Object.entries(PRESETS).map(([id, p]) => `
            <button type="button" class="preset-tile ${id === presetSel ? 'on' : ''}" data-preset="${id}" title="${esc(p.baseUrl || p.name)}">
              <span style="color:${p.color}">${mark(id, 20)}</span><span>${esc(p.name)}</span>
            </button>`).join('')}
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <div class="field-label">${esc(t('prov.name'))} *</div>
          <input class="input" id="pfName" value="${esc(data.name)}" placeholder="${esc(t('prov.namePh'))}"/>
        </div>
        <div class="form-group">
          <div class="field-label">${esc(t('prov.baseUrl'))} *</div>
          <input class="input mono ltr" id="pfUrl" value="${esc(data.baseUrl)}" placeholder="${esc(t('prov.baseUrlPh'))}"/>
        </div>
      </div>
      <div class="form-group">
        <div class="field-label">${esc(t('prov.notes'))}</div>
        <textarea class="input" id="pfNotes" placeholder="${esc(t('prov.notesPh'))}">${esc(data.notes || '')}</textarea>
      </div>
    </div>
    <div class="modal-acts">
      <button class="btn" data-close>${esc(t('actions.cancel'))}</button>
      <button class="btn primary" id="pfSave">${icon('check', 16)} ${esc(t('actions.save'))}</button>
    </div>`);
  b.querySelector('[data-close]').onclick = closeModal;
  const nameIn = b.querySelector('#pfName'), urlIn = b.querySelector('#pfUrl');
  b.querySelectorAll('[data-preset]').forEach(tile => tile.addEventListener('click', () => {
    presetSel = tile.dataset.preset;
    b.querySelectorAll('[data-preset]').forEach(x2 => x2.classList.toggle('on', x2 === tile));
    const p = PRESETS[presetSel];
    const isPresetUrl = Object.values(PRESETS).some(pp => pp.baseUrl && pp.baseUrl === urlIn.value.trim());
    const isPresetName = Object.values(PRESETS).some(pp => pp.name === nameIn.value.trim());
    if (!nameIn.value.trim() || isPresetName) nameIn.value = p.name === 'Custom' ? '' : p.name;
    if (!urlIn.value.trim() || isPresetUrl) urlIn.value = p.baseUrl;
  }));
  b.querySelector('#pfSave').onclick = () => {
    const name = nameIn.value.trim(), url = urlIn.value.trim().replace(/\/+$/, '');
    if (!name || !/^https?:\/\/.+/i.test(url)) { toast(t('err.title'), { type:'bad', icon:'alert' }); return; }
    if (prov) {
      Object.assign(prov, { name, baseUrl:url, preset:presetSel, auth:PRESETS[presetSel].auth, notes: b.querySelector('#pfNotes').value.trim(), editedAt: nowISO() });
    } else {
      S.providers.push({ id: uid(), name, baseUrl:url, preset:presetSel, auth:PRESETS[presetSel].auth,
        notes: b.querySelector('#pfNotes').value.trim(), createdAt: nowISO(), editedAt: nowISO(), keys: [] });
      pushActivity('provAdd', { name });
    }
    closeModal(); persist(); render();
    toast(t('prov.saved'), { type:'ok', icon:'check' });
  };
}

/* ---------- key modal ---------- */
function openKeyModal(prov, key) {
  if (!prov) {
    if (!S.providers.length) { openProviderModal(null); return; }
    prov = S.providers[0];
  }
  const isNew = !key;
  const data = key || { label:'', value:'', isDefault: prov.keys.length === 0, notes:'', models:[] };
  const b = openModal(`
    <div class="modal-head">
      <span class="mh-ic">${icon(prov ? 'key2' : 'key2')}</span>
      <div><div class="modal-title">${esc(t(key ? 'key.title.edit' : 'key.title.new'))}</div>
      <div class="modal-sub">${esc(t('prov.sub'))}</div></div>
      <button class="icon-btn modal-x" data-close>${icon('x')}</button>
    </div>
    <div class="modal-body">
      ${isNew ? `
      <div class="form-group">
        <div class="field-label">${icon('folder', 13)} ${esc(t('key.provider'))}</div>
        <select class="input" id="kfProv">
          ${S.providers.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}
        </select>
      </div>` : ''}
      <div class="form-row">
        <div class="form-group">
          <div class="field-label">${esc(t('key.label'))}</div>
          <input class="input" id="kfLabel" value="${esc(data.label)}" placeholder="${esc(t('key.labelPh'))}"/>
        </div>
        <div class="form-group">
          <div class="field-label">${icon('star', 12)} ${esc(t('key.isDefault'))}</div>
          <label class="check-row" style="height:40px;padding:0 10px;background:var(--input);border:1px solid var(--border);border-radius:var(--r-md)">
            <input type="checkbox" id="kfDefault" ${data.isDefault ? 'checked' : ''}/> ${icon('star', 13)}
          </label>
        </div>
      </div>
      <div class="form-group">
        <div class="field-label">${esc(t('key.value'))} *</div>
        <div style="display:flex;gap:8px">
          <input class="input mono ltr" id="kfValue" type="password" value="${esc(data.value)}" placeholder="${esc(t('key.valuePh'))}" style="flex:1"/>
          <button type="button" class="btn" id="kfShow" style="height:40px">${icon('eye', 16)}</button>
        </div>
        <div class="field-hint">${esc(t('key.valuePh'))}</div>
      </div>
      <div class="form-group">
        <div class="field-label">${icon('layersPlus', 13)} ${esc(t('key.modelsField'))}</div>
        <textarea class="input mono ltr" id="kfModels" rows="3" placeholder="${esc(t('key.modelsFieldPh'))}">${esc((data.models || []).join('\n'))}</textarea>
      </div>
      <div class="form-group">
        <div class="field-label">${icon('info', 12)} ${esc(t('key.notes'))}</div>
        <textarea class="input" id="kfNotes" placeholder="…">${esc(data.notes || '')}</textarea>
      </div>
    </div>
    <div class="modal-acts">
      <button class="btn" data-close>${esc(t('actions.cancel'))}</button>
      ${!isNew ? `<button class="btn danger" id="kfDel">${icon('trash', 15)} ${esc(t('actions.delete'))}</button>` : ''}
      <button class="btn primary" id="kfSave">${icon('check', 16)} ${esc(t('actions.save'))}</button>
    </div>`, { wide: true });
  b.querySelector('[data-close]').onclick = closeModal;
  b.querySelector('#kfShow').onclick = () => {
    const inp = b.querySelector('#kfValue');
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    b.querySelector('#kfShow').innerHTML = icon(show ? 'eyeoff' : 'eye', 16);
  };
  b.querySelector('#kfDel')?.addEventListener('click', async () => {
    closeModal();
    deleteKeyWithUndo(prov.id, key.id);
  });
  b.querySelector('#kfSave').onclick = async () => {
    let target = prov;
    if (isNew) {
      const sel = b.querySelector('#kfProv').value;
      target = S.providers.find(p => p.id === sel) || prov;
    }
    const label = b.querySelector('#kfLabel').value.trim() || t('keys.default');
    const value = b.querySelector('#kfValue').value.trim();
    if (!value) { toast(t('err.title'), { type:'bad', icon:'alert' }); return; }
    const isDefault = b.querySelector('#kfDefault').checked;
    const notes = b.querySelector('#kfNotes').value.trim();
    const models = parseModelsStr(b.querySelector('#kfModels').value);
    if (isNew) {
      if (target.keys.some(k => k.value === value)) { toast(t('err.dupe'), { type:'bad', icon:'alert' }); return; }
      target.keys.push({ id: uid(), label, value, status:'unknown', lastTestedAt:null, latencyMs:null, history:[], models, isDefault, notes, usage:null, createdAt: nowISO(), editedAt: nowISO() });
      pushActivity('add', { label });
      toast(t('toast.keyAdded', { label }), { type:'ok', icon:'check' });
    } else {
      key.label = label; key.value = value; key.notes = notes; key.editedAt = nowISO();
      if (models.length) key.models = models;
      else if ((key.models || []).length && b.querySelector('#kfModels').value.trim() === '') key.models = [];
      pushActivity('edit', { label });
      toast(t('key.saved'), { type:'ok', icon:'check' });
    }
    if (isDefault) target.keys.forEach(k => { k.isDefault = k === (key || target.keys[target.keys.length-1]); });
    closeModal(); persist(); setView('keys'); render();
    if (isNew) setTimeout(() => testKey(target.id, target.keys[target.keys.length-1].id).catch(()=>{}), 350);
  };
}

/* ---------- models modal (manual add / remove) ---------- */
function openModelsModal(prov, key) {
  const b = openModal(`
    <div class="modal-head">
      <span class="mh-ic">${icon('layers')}</span>
      <div><div class="modal-title">${esc(t('models.title', { prov: prov.name }))} · ${esc(key.label || '')}</div>
      <div class="modal-sub">${esc(t('models.manualHint'))}</div></div>
      <button class="icon-btn modal-x" data-close>${icon('x')}</button>
    </div>
    <div class="modal-body">
      <div class="form-group">
        <div class="field-label">${icon('layersPlus', 13)} ${esc(t('models.add'))}</div>
        <div style="display:flex;gap:8px">
          <input class="input mono ltr" id="mfAdd" placeholder="${esc(t('models.addPh'))}" style="flex:1"/>
          <button class="btn primary" id="mfAddBtn" style="height:40px">${icon('plus', 16)}</button>
        </div>
        <div class="field-hint">${esc(t('models.clickCopy'))}</div>
      </div>
      <div class="form-group">
        <input class="input mono ltr" id="mfSearch" placeholder="${esc(t('models.search'))}"/>
      </div>
      <div class="models-list" id="mfList"></div>
    </div>
    <div class="modal-acts">
      <button class="btn" id="mfTest">${icon('refresh', 15)} ${esc(t('models.retest'))}</button>
      <span class="spacer"></span>
      <button class="btn" id="mfJson">${icon('braces', 15)} ${esc(t('models.copyJson'))}</button>
      <button class="btn primary" id="mfAll">${icon('copy', 15)} ${esc(t('models.copyAll'))}</button>
    </div>`, { wide: true });
  b.querySelector('[data-close]').onclick = closeModal;
  const list = b.querySelector('#mfList');
  const renderList = q => {
    const models = key.models || [];
    const items = models.filter(m => !q || m.toLowerCase().includes(q.toLowerCase()));
    list.innerHTML = items.length ? items.map(m => `
      <div class="model-row">
        <span class="mr-i">${icon('layers', 13)}</span><span class="mr-name">${esc(m)}</span>
        <button class="mr-act" data-copy="${esc(m)}" title="${esc(t('actions.copy'))}">${icon('copy', 13)}</button>
        <button class="mr-act danger" data-rm="${esc(m)}" title="${esc(t('actions.delete'))}">${icon('trash', 13)}</button>
      </div>`).join('') : `<div style="padding:22px;text-align:center;color:var(--text3);font-size:.82rem">${esc(t('models.empty'))}</div>`;
    list.querySelectorAll('[data-copy]').forEach(btn => btn.onclick = () => copyAndToast(btn.dataset.copy, 'copy.model', null, key.label));
    list.querySelectorAll('[data-rm]').forEach(btn => btn.onclick = () => {
      key.models = (key.models || []).filter(m => m !== btn.dataset.rm);
      key.editedAt = nowISO();
      persist();
      toast(t('models.removed') + ': ' + btn.dataset.rm, { type:'info', icon:'trash', timeout: 1800 });
      renderList(b.querySelector('#mfSearch').value);
      if (RT.view === 'keys') render();
    });
  };
  renderList('');
  const addModel = () => {
    const inp = b.querySelector('#mfAdd');
    const val = inp.value.trim();
    if (!val) return;
    key.models = key.models || [];
    if (key.models.includes(val)) { toast(t('models.dupe'), { type:'bad', icon:'alert' }); return; }
    key.models.push(val);
    key.editedAt = nowISO();
    inp.value = '';
    persist();
    toast(t('models.added') + ': ' + val, { type:'ok', icon:'layersPlus', timeout: 1800 });
    renderList(b.querySelector('#mfSearch').value);
    if (RT.view === 'keys') render();
  };
  b.querySelector('#mfAddBtn').onclick = addModel;
  b.querySelector('#mfAdd').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addModel(); } });
  b.querySelector('#mfSearch').addEventListener('input', e => renderList(e.target.value));
  b.querySelector('#mfAll').onclick = () => copyAndToast((key.models || []).join('\n'), 'copy.models', null, key.label);
  b.querySelector('#mfJson').onclick = () => copyAndToast(JSON.stringify(key.models || [], null, 2), 'copy.json', null, key.label);
  b.querySelector('#mfTest').onclick = async () => { closeModal(); await testKey(prov.id, key.id); };
}

/* ---------- usage / credit modal ---------- */
function openUsageModal(prov, key) {
  const u = key.usage || {};
  const b = openModal(`
    <div class="modal-head">
      <span class="mh-ic">${icon('gauge')}</span>
      <div><div class="modal-title">${esc(t('usage.title'))}</div>
      <div class="modal-sub">${esc(t('usage.sub', { label: key.label || prov.name }))}</div></div>
      <button class="icon-btn modal-x" data-close>${icon('x')}</button>
    </div>
    <div class="modal-body">
      <div class="form-row">
        <div class="form-group">
          <div class="field-label">${icon('wallet', 13)} ${esc(t('usage.limit'))}</div>
          <input class="input mono ltr" id="ufLimit" type="number" min="0" step="any" value="${u.limit != null ? esc(String(u.limit)) : ''}" placeholder="∞"/>
        </div>
        <div class="form-group">
          <div class="field-label">${esc(t('usage.unit'))}</div>
          <select class="input" id="ufUnit">
            ${[['credit','usage.unit.credit'],['token','usage.unit.token'],['usd','usage.unit.usd']].map(([v, k]) =>
              `<option value="${v}" ${(u.unit || 'credit') === v ? 'selected' : ''}>${esc(t(k))}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <div class="field-label">${icon('gauge', 13)} ${esc(t('usage.used'))}</div>
          <input class="input mono ltr" id="ufUsed" type="number" min="0" step="any" value="${u.used != null ? esc(String(u.used)) : ''}" placeholder="0"/>
        </div>
        <div class="form-group">
          <div class="field-label">${icon('calendar', 13)} ${esc(t('usage.expiresAt'))}</div>
          <input class="input ltr" id="ufExp" type="date" value="${u.expiresAt ? esc(String(u.expiresAt).slice(0, 10)) : ''}"/>
        </div>
      </div>
      <div class="form-group">
        <div class="field-hint">${icon('info', 12)} ${esc(t('models.manualHint'))}</div>
      </div>
    </div>
    <div class="modal-acts">
      <span class="spacer"></span>
      ${key.usage ? `<button class="btn danger" id="ufClear">${icon('trash', 15)} ${esc(t('actions.delete'))}</button>` : ''}
      <button class="btn primary" id="ufSave">${icon('check', 16)} ${esc(t('actions.save'))}</button>
    </div>`, { wide: true });
  b.querySelector('[data-close]').onclick = closeModal;
  b.querySelector('#ufSave').onclick = () => {
    const limit = parseFloat(b.querySelector('#ufLimit').value);
    const used = parseFloat(b.querySelector('#ufUsed').value);
    const exp = b.querySelector('#ufExp').value;
    const unit = b.querySelector('#ufUnit').value;
    if ((isNaN(limit) || b.querySelector('#ufLimit').value.trim() === '') && (isNaN(used) || b.querySelector('#ufUsed').value.trim() === '') && !exp) {
      key.usage = null;
    } else {
      key.usage = {
        limit: isNaN(limit) || b.querySelector('#ufLimit').value.trim() === '' ? null : limit,
        used: isNaN(used) ? 0 : used,
        unit, expiresAt: exp ? new Date(exp + 'T12:00:00').toISOString() : null,
      };
    }
    key.editedAt = nowISO();
    closeModal(); persist(); render();
    toast(t('usage.saved'), { type:'ok', icon:'gauge' });
  };
  b.querySelector('#ufClear')?.addEventListener('click', () => {
    key.usage = null; key.editedAt = nowISO();
    closeModal(); persist(); render();
    toast(t('usage.cleared'), { type:'info', icon:'refresh' });
  });
}

/* ---------- delete with undo ---------- */
function deleteKeyWithUndo(pid, kid) {
  const prov = S.providers.find(p => p.id === pid); if (!prov) return;
  const idx = prov.keys.findIndex(k => k.id === kid); if (idx < 0) return;
  const key = prov.keys[idx];
  const wasDefault = key.isDefault;
  prov.keys.splice(idx, 1);
  pushActivity('delete', { label: key.label });
  persist(); render();
  toast(t('key.deleted'), { type:'info', icon:'trash', timeout: 8000, actionLabel: t('actions.undo'), onAction: () => {
    prov.keys.splice(Math.min(idx, prov.keys.length), 0, key);
    if (wasDefault) prov.keys.forEach(k => { k.isDefault = k.id === kid; });
    persist(); render();
  }});
}
async function deleteProvider(pid) {
  const p = S.providers.find(x => x.id === pid); if (!p) return;
  const ok = await confirmDialog({ text: t('prov.confirmDel', { name: p.name, n: p.keys.length }), okLabel: t('confirm.del'), danger: true });
  if (!ok) return;
  S.providers = S.providers.filter(x => x.id !== pid);
  pushActivity('provDel', { name: p.name });
  persist(); render();
  toast(t('prov.deleted'), { type:'info', icon:'trash' });
}

/* ---------- copy helpers ---------- */
async function copyAndToast(txt, msgKey, btn, label) {
  const ok = await copyText(txt);
  if (ok) {
    toast(t(msgKey), { type:'ok', icon:'check', timeout: 1800 });
    if (btn) {
      const old = btn.innerHTML;
      btn.classList.add('copied');
      btn.innerHTML = `${icon('check', 14)}`;
      setTimeout(() => { btn.classList.remove('copied'); btn.innerHTML = old; }, 1200);
    }
    pushActivity('copy', { label: label || '—' });
  } else toast(t('copy.fail'), { type:'bad', icon:'alert' });
}

/* ---------- export / import ---------- */
function downloadFile(name, content, type = 'application/json') {
  const blob = new Blob([content], { type: type + ';charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
}
async function exportData(kind) {
  if (RT.locked) { toast(t('unlock.title'), { type:'info', icon:'lock' }); return; }
  const stamp = new Date().toISOString().slice(0, 10);
  if (kind === 'env') {
    const lines = [];
    for (const p of S.providers) for (const k of p.keys) lines.push(fmtEnv(p, k));
    const content = lines.join('\n\n');
    const fname = `apipad-${stamp}.env`;
    if (NATIVE) { const r = await padExport(fname, content); toast(r.ok ? `${t('set.backup')} → ${r.path}` : r.err, { type: r.ok ? 'ok' : 'bad' }); }
    else downloadFile(fname, content, 'text/plain');
    return;
  }
  const obj = { app:'apipad', version:2, exportedAt: nowISO(), settings: S.settings, providers: S.providers, activity: S.activity };
  const content = JSON.stringify(obj, null, 2);
  const fname = `apipad-backup-${stamp}.json`;
  if (NATIVE) { const r = await padExport(fname, content); toast(r.ok ? `${t('set.backup')} → ${r.path}` : r.err, { type: r.ok ? 'ok' : 'bad' }); }
  else downloadFile(fname, content);
}
function pickImportFile() {
  if (RT.importInput) RT.importInput.remove();
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.json,application/json';
  inp.style.display = 'none';
  document.body.appendChild(inp);
  RT.importInput = inp;
  inp.onchange = async () => {
    const file = inp.files && inp.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      let parsed = JSON.parse(text);
      let st;
      if (Array.isArray(parsed) || (parsed && Array.isArray(parsed.keys))) st = migrateV1(parsed);
      else if (parsed && Array.isArray(parsed.providers)) { st = parsed; st.settings = { ...DEFAULT_SETTINGS, ...(st.settings||{}) }; }
      else throw new Error('bad');
      const ok = await confirmDialog({ text: t('set.confirmImport'), danger: true });
      if (!ok) return;
      if (st.settings.vaultOn && st.vault) { st.vault = null; st.settings.vaultOn = false; }
      S = st;
      pushActivity('import', {});
      if (NATIVE) await doSave(); else persist();
      applyAppearance(); render();
      toast(t('set.imported'), { type:'ok', icon:'check' });
    } catch { toast(t('set.importBad'), { type:'bad', icon:'alert' }); }
  };
  inp.click();
}

/* ---------- unlock screen ---------- */
function showUnlock() {
  const ov = $('#unlockOverlay');
  ov.hidden = false;
  $('#unlockLogo').innerHTML = icon('logo', 74);
  $('#unlockTitle').textContent = t('unlock.title');
  $('#unlockSub').textContent = t('unlock.sub');
  $('#unlockBtn').textContent = t('unlock.btn');
  $('#unlockError').hidden = true;
  setTimeout(() => $('#unlockPass').focus(), 60);
}
function hideUnlock() { $('#unlockOverlay').hidden = true; $('#unlockPass').value = ''; }
async function handleUnlock(e) {
  e.preventDefault();
  const pass = $('#unlockPass').value;
  const errEl = $('#unlockError');
  if (!pass) return;
  $('#unlockBtn').disabled = true;
  const ok = await tryUnlock(pass);
  $('#unlockBtn').disabled = false;
  if (!ok) {
    errEl.textContent = t('unlock.wrong');
    errEl.hidden = false;
    const card = $('.unlock-card');
    card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  }
}

/* ---------- command palette ---------- */
function closePalette() { const b = $('.palette-backdrop'); if (b) b.remove(); }
function paletteActions() {
  const acts = [
    { icon:'key2', label: t('palette.newKey'), run: () => openKeyModal(null, null) },
    { icon:'folder', label: t('palette.newProv'), run: () => openProviderModal(null) },
    { icon:'zap', label: t('palette.testAll'), run: testAll },
    { icon:'palette', label: t('palette.theme'), run: () => { S.settings.theme = (document.documentElement.dataset.theme === 'dark') ? 'light' : 'dark'; applyAppearance(); persist(); renderChrome(); } },
    { icon:'globe', label: t('palette.lang'), run: () => { S.settings.lang = S.settings.lang === 'fa' ? 'en' : 'fa'; applyAppearance(); persist(); render(); } },
    { icon:'braces', label: t('palette.export'), run: () => exportData('json') },
    { icon:'filetext', label: t('palette.exportEnv'), run: () => exportData('env') },
    { icon:'dashboard', label: t('palette.dashboard'), run: () => setView('dashboard') },
    { icon:'keys', label: t('palette.keys'), run: () => setView('keys') },
    { icon:'bell', label: t('notif.title'), run: () => setView('notifs') },
    { icon:'settings', label: t('palette.settings'), run: () => setView('settings') },
    { icon:'panel', label: t('sidebar.collapse'), run: () => toggleSidebar() },
  ];
  if (S.settings.vaultOn && !RT.locked) acts.push({ icon:'lock', label: t('palette.lock'), run: lockNow });
  return acts;
}
function paletteKeys() {
  const out = [];
  for (const p of S.providers) for (const k of p.keys) {
    out.push({ icon:'key2', label: `${p.name} / ${k.label}`, hint: t('st.' + (k.status || 'unknown')), run: () => {
      setView('keys');
      setTimeout(() => {
        const card = document.querySelector(`.keyrow[data-kid="${k.id}"]`);
        if (card) {
          RT.expandedKeys.add(k.id);
          render();
          const card2 = document.querySelector(`.keyrow[data-kid="${k.id}"]`);
          if (card2) { card2.scrollIntoView({ behavior:'smooth', block:'center' }); card2.classList.add('flash-valid'); setTimeout(() => card2.classList.remove('flash-valid'), 1400); }
        }
      }, 80);
    } });
  }
  return out;
}
function openPalette() {
  if (RT.locked) return;
  closePalette();
  const b = document.createElement('div');
  b.className = 'palette-backdrop';
  b.innerHTML = `
    <div class="palette">
      <div class="palette-input">${icon('search')}<input id="palIn" placeholder="${esc(t('palette.placeholder'))}"/></div>
      <div class="palette-list" id="palList"></div>
    </div>`;
  b.addEventListener('pointerdown', e => { if (e.target === b) closePalette(); });
  $('#paletteRoot').appendChild(b);
  const inp = b.querySelector('#palIn');
  const list = b.querySelector('#palList');
  RT.paletteSel = 0;
  const draw = () => {
    const q = inp.value.trim().toLowerCase();
    const toks = q.split(/\s+/);
    let items = [...paletteActions().map(a => ({ ...a, isKey: false })), ...paletteKeys().map(a => ({ ...a, isKey: true }))];
    if (q) items = items.filter(it => toks.every(tk => it.label.toLowerCase().includes(tk)));
    RT.paletteItems = items;
    RT.paletteSel = Math.min(RT.paletteSel, Math.max(0, items.length - 1));
    list.innerHTML = items.length ? items.map((it, i) => `
      <div class="pi ${i === RT.paletteSel ? 'sel' : ''}" data-pi="${i}">
        <span class="pi-ic">${icon(it.icon)}</span><span><b>${esc(it.label)}</b></span>
        ${it.hint ? `<small>${esc(it.hint)}</small>` : `<span class="pi-hint">${icon('command', 10)} K</span>`}
      </div>`).join('')
      : `<div class="palette-empty">${esc(t('palette.empty'))}</div>`;
    list.querySelectorAll('[data-pi]').forEach(row => {
      row.onclick = () => { const it = RT.paletteItems[+row.dataset.pi]; closePalette(); it && it.run(); };
      row.onpointerenter = () => { RT.paletteSel = +row.dataset.pi; list.querySelectorAll('.pi').forEach(x2 => x2.classList.toggle('sel', x2 === row)); };
    });
  };
  inp.addEventListener('input', () => { RT.paletteSel = 0; draw(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = RT.paletteItems.length;
      if (!n) return;
      RT.paletteSel = (RT.paletteSel + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
      list.querySelectorAll('.pi').forEach(x2 => x2.classList.toggle('sel', +x2.dataset.pi === RT.paletteSel));
      list.querySelector('.pi.sel')?.scrollIntoView({ block:'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const it = RT.paletteItems[RT.paletteSel];
      closePalette(); it && it.run();
    }
  });
  draw();
  setTimeout(() => inp.focus(), 40);
}

/* ---------- view switching ---------- */
function setView(v) {
  RT.view = v;
  render();
}
function render() {
  applyAppearance();
  applySidebar();
  $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === RT.view));
  const main = $('#main');
  if (RT.view === 'dashboard') renderDashboard(main);
  else if (RT.view === 'keys') renderKeys(main);
  else if (RT.view === 'notifs') renderNotifs(main);
  else renderSettings(main);
  renderChrome();
  localizeChrome();
}
function localizeChrome() {
  const els = $$('[data-t],[data-t-ph],[data-tip-key]');
  els.forEach(el => {
    if (el.dataset.t) el.textContent = t(el.dataset.t);
    if (el.dataset.tPh) el.placeholder = t(el.dataset.tPh);
    if (el.dataset.tipKey) el.title = t(el.dataset.tipKey);
  });
  document.title = 'API Pad';
}

/* ---------- main event delegation ---------- */
async function handleAction(btn) {
  const act = btn.dataset.act;
  const pid = btn.dataset.pid, kid = btn.dataset.kid;
  const prov = pid ? S.providers.find(p => p.id === pid) : null;
  const key = (prov && kid) ? prov.keys.find(k => k.id === kid) : null;
  switch (act) {
    case 'togglekey': {
      if (kid) { RT.expandedKeys.has(kid) ? RT.expandedKeys.delete(kid) : RT.expandedKeys.add(kid); render(); }
      break;
    }
    case 'toggleprov': {
      if (pid) {
        const u = UI();
        u.collapsed = u.collapsed || [];
        const i = u.collapsed.indexOf(pid);
        if (i >= 0) u.collapsed.splice(i, 1); else u.collapsed.push(pid);
        persist();
        const sec = document.querySelector(`.provider[data-prov="${pid}"]`);
        if (sec) { sec.classList.toggle('collapsed'); sec.querySelector('.prov-head').title = t(sec.classList.contains('collapsed') ? 'keys.expand' : 'keys.collapse'); }
        else render();
      }
      break;
    }
    case 'collapse-all': {
      const u = UI(); u.collapsed = S.providers.map(p => p.id); RT.expandedKeys.clear(); persist(); render(); break;
    }
    case 'expand-all': {
      const u = UI(); u.collapsed = []; persist(); render(); break;
    }
    case 'test': if (prov && key) testKey(prov.id, key.id).catch(() => {}); break;
    case 'testprov': if (prov) for (const k of prov.keys) await testKey(prov.id, k.id, { silent: true }); toast(t('actions.testAll') + ' ✓', { type:'ok', icon:'check' }); render(); break;
    case 'eye': {
      if (kid) { RT.revealed.has(kid) ? RT.revealed.delete(kid) : RT.revealed.add(kid); render(); }
      break;
    }
    case 'copykey': if (prov && key) copyAndToast(key.value, 'copy.key', btn, key.label); break;
    case 'copyurl': if (prov) copyAndToast(prov.baseUrl, 'copy.url', btn); break;
    case 'copymodels': {
      if (prov && key) {
        if ((key.models || []).length) copyAndToast(key.models.join('\n'), 'copy.models', btn, key.label);
        else openModelsModal(prov, key);
      }
      break;
    }
    case 'copyenv': if (prov && key) copyAndToast(fmtEnv(prov, key), 'copy.env', btn, key.label); break;
    case 'copycurl': if (prov && key) copyAndToast(fmtCurl(prov, key), 'copy.curl', btn, key.label); break;
    case 'copyjson': if (prov && key) copyAndToast(fmtJson(prov, key), 'copy.json', null, key.label); break;
    case 'models': if (prov && key) openModelsModal(prov, key); break;
    case 'usage': if (prov && key) openUsageModal(prov, key); break;
    case 'editkey': if (prov && key) openKeyModal(prov, key); break;
    case 'delkey': if (prov && key) deleteKeyWithUndo(prov.id, key.id); break;
    case 'star': {
      if (prov && key) { prov.keys.forEach(k => { k.isDefault = k.id === key.id; }); key.editedAt = nowISO(); persist(); render(); }
      break;
    }
    case 'keymenu': {
      if (prov && key) openMenu(btn, [
        { icon:'pencil', label: t('actions.edit'), onClick: () => openKeyModal(prov, key) },
        { icon:'layers', label: t('keys.models'), onClick: () => openModelsModal(prov, key) },
        { icon:'gauge', label: t('usage.setUsage'), onClick: () => openUsageModal(prov, key) },
        { icon:'copy', label: t('kc.copyJson'), onClick: () => copyAndToast(fmtJson(prov, key), 'copy.json', null, key.label) },
        '-',
        { icon:'star', label: t('keys.setDefault'), onClick: () => handleAction({ dataset: { act:'star', pid: prov.id, kid: key.id } }) },
        { icon:'trash', label: t('actions.delete'), danger: true, onClick: () => deleteKeyWithUndo(prov.id, key.id) },
      ]);
      break;
    }
    case 'provmenu': {
      if (prov) openMenu(btn, [
        { icon:'plus', label: t('actions.addKey'), onClick: () => openKeyModal(prov, null) },
        { icon:'pencil', label: t('actions.edit'), onClick: () => openProviderModal(prov) },
        { icon:'zap', label: t('keys.testProvider'), onClick: () => handleAction({ dataset: { act:'testprov', pid: prov.id } }) },
        { icon:'copy', label: t('prov.copyUrl'), onClick: () => copyAndToast(prov.baseUrl, 'copy.url') },
        { icon:'braces', label: t('prov.export'), onClick: () => copyAndToast(JSON.stringify(prov, null, 2), 'copy.json') },
        '-',
        { icon:'trash', label: t('actions.delete'), danger: true, onClick: () => deleteProvider(prov.id) },
      ]);
      break;
    }
    case 'addkey-to': if (prov) openKeyModal(prov, null); break;
    case 'filter': RT.filter = btn.dataset.filter; render(); break;
    case 'goto-notifs': setView('notifs'); break;
    case 'notif-dismiss': {
      if (btn.dataset.nid) { UI().dismissed = [...(UI().dismissed || []), btn.dataset.nid]; persist(); render(); }
      break;
    }
    case 'notif-dismiss-all': {
      UI().dismissed = [...new Set([...(UI().dismissed || []), ...computeNotifs().map(n => n.id)])]; persist(); render(); break;
    }
    case 'notif-clear-dismissed': { UI().dismissed = []; persist(); render(); break; }
    case 'quick-addkey': openKeyModal(null, null); break;
    case 'quick-addprov': openProviderModal(null); break;
    case 'quick-testall': testAll(); break;
    case 'quick-export': exportData('json'); break;
    case 'quick-import': pickImportFile(); break;
    case 'custom-accent': $('#accentPick')?.click(); break;
    case 'export-json': exportData('json'); break;
    case 'export-env': exportData('env'); break;
    case 'import-data': pickImportFile(); break;
    case 'open-folder': if (NATIVE) padReveal(RT.dataPath || 'data.json'); break;
    case 'reset-all': {
      const ok = await confirmDialog({ text: t('set.reset.confirm'), okLabel: t('confirm.del'), danger: true });
      if (ok) { S = freshState(); if (NATIVE) await doSave(); else persist(); applyAppearance(); render(); toast(t('set.reset.done'), { type:'info', icon:'refresh' }); }
      break;
    }
    case 'vault-on': openVaultModal('set'); break;
    case 'vault-change': openVaultModal('change'); break;
    case 'vault-off': openVaultModal('off'); break;
    case 'lock-now': lockNow(); break;
  }
}
function openVaultModal(mode) {
  const b = openModal(`
    <div class="modal-head">
      <span class="mh-ic">${icon(mode === 'off' ? 'unlock' : 'lock')}</span>
      <div><div class="modal-title">${esc(t('set.vault'))}</div><div class="modal-sub">${esc(t('set.vault.sub'))}</div></div>
      <button class="icon-btn modal-x" data-close>${icon('x')}</button>
    </div>
    <div class="modal-body">
      ${mode !== 'set' ? `
      <div class="form-group">
        <div class="field-label">${esc(t('set.vault.change') + ' — ' + t('unlock.btn'))}</div>
        <input class="input mono" type="password" id="vfCur" dir="ltr"/>
      </div>` : ''}
      ${mode !== 'off' ? `
      <div class="form-group">
        <div class="field-label">${esc(t('set.vault.newPass'))} *</div>
        <input class="input mono" type="password" id="vfPass" placeholder="${esc(t('set.vault.passPh'))}" dir="ltr"/>
      </div>` : ''}
      <div class="form-group">
        <div class="field-label">${icon('info', 13)}</div>
        <div class="field-hint" id="vfHint"></div>
      </div>
    </div>
    <div class="modal-acts">
      <button class="btn" data-close>${esc(t('actions.cancel'))}</button>
      <button class="btn ${mode === 'off' ? 'danger' : 'primary'}" id="vfGo">${icon(mode === 'off' ? 'unlock' : 'check', 16)} ${esc(t(mode === 'off' ? 'set.vault.off' : 'actions.confirm'))}</button>
    </div>`);
  b.querySelector('[data-close]').onclick = closeModal;
  const hint = b.querySelector('#vfHint');
  hint.textContent = mode === 'off' ? t('set.vault.confirmOff') : t('set.vault.sub');
  b.querySelector('#vfGo').onclick = async () => {
    const pass = b.querySelector('#vfPass')?.value || '';
    const cur = b.querySelector('#vfCur')?.value || '';
    if (mode === 'set') {
      if (pass.length < 6) { toast(t('set.vault.passShort'), { type:'bad', icon:'alert' }); return; }
      closeModal(); enableVault(pass); toast(t('set.vault.enabled') + ' ✓', { type:'ok', icon:'shield' });
    } else if (mode === 'change') {
      if (pass.length < 6) { toast(t('set.vault.passShort'), { type:'bad', icon:'alert' }); return; }
      const key = await deriveVaultKey(cur, b64d(S.vault.salt));
      try { await vaultOpen(key, S.vault.ct); } catch { toast(t('set.vault.wrong'), { type:'bad', icon:'alert' }); return; }
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const newKey = await deriveVaultKey(pass, salt);
      S.vault = { salt: b64e(salt), iter: VAULT_ITER, ct: await vaultSeal(newKey, { providers: S.providers, activity: S.activity }) };
      RT.vaultKey = newKey; RT.pass = pass;
      closeModal(); persist(); toast(t('set.vault.change') + ' ✓', { type:'ok', icon:'check' });
    } else {
      const key = await deriveVaultKey(cur, b64d(S.vault.salt));
      try { await vaultOpen(key, S.vault.ct); } catch { toast(t('set.vault.wrong'), { type:'bad', icon:'alert' }); return; }
      closeModal(); disableVault();
    }
  };
}

/* ---------- sidebar rail (collapsible) ---------- */
function isRail() { return (UI().sidebar === 'rail') || innerWidth <= 980; }
function applySidebar() { $('#appRoot').classList.toggle('rail', isRail()); }
function toggleSidebar() {
  UI().sidebar = isRail() ? 'full' : 'rail';
  persist();
  applySidebar();
  const btn = $('#btnSidebar');
  if (btn) btn.title = t(isRail() ? 'sidebar.expand' : 'sidebar.collapse');
}
window.addEventListener('resize', applySidebar);

/* ---------- static chrome events ---------- */
function bindChrome() {
  $$('.nav-item').forEach(n => n.addEventListener('click', () => setView(n.dataset.view)));
  $('#btnSidebar').addEventListener('click', toggleSidebar);
  $('#btnTheme').addEventListener('click', () => {
    S.settings.theme = (document.documentElement.dataset.theme === 'dark') ? 'light' : 'dark';
    applyAppearance(); persist(); renderChrome();
  });
  $('#btnLang').addEventListener('click', () => {
    S.settings.lang = S.settings.lang === 'fa' ? 'en' : 'fa';
    applyAppearance(); persist(); render(); localizeChrome();
  });
  $('#btnLock').addEventListener('click', lockNow);
  $('#btnBell').addEventListener('click', () => setView('notifs'));
  $('#btnAdd').addEventListener('click', e => {
    openMenu(e.currentTarget, [
      { icon:'key2', label: t('actions.addKey'), onClick: () => openKeyModal(null, null) },
      { icon:'folder', label: t('actions.addProvider'), onClick: () => openProviderModal(null) },
    ]);
  });
  $('#btnPalette').addEventListener('click', openPalette);
  $('#unlockForm').addEventListener('submit', handleUnlock);
  const search = $('#searchInput');
  search.addEventListener('input', debounce(() => {
    RT.search = search.value;
    if (RT.view !== 'keys') setView('keys'); else render();
  }, 140));
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (btn) { handleAction(btn); return; }
    const model = e.target.closest('[data-model]');
    if (model) return;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if ($('.palette-backdrop')) { closePalette(); return; }
      if ($('.ctxmenu')) { closeMenu(); return; }
      if ($('.modal-backdrop')) { closeModal(); return; }
      return;
    }
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    const inInput = /INPUT|TEXTAREA|SELECT/.test(tag);
    const mod = e.ctrlKey || e.metaKey;
    if (mod && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); return; }
    if (mod && !e.shiftKey && e.key.toLowerCase() === 'f') { e.preventDefault(); $('#searchInput').focus(); return; }
    if (mod && !e.shiftKey && e.key.toLowerCase() === 'b') { e.preventDefault(); toggleSidebar(); return; }
    if (mod && e.shiftKey && e.key.toLowerCase() === 't') { e.preventDefault(); testAll(); return; }
    if (mod && e.shiftKey && e.key.toLowerCase() === 'l') { if (S.settings.vaultOn && !RT.locked) { e.preventDefault(); lockNow(); } return; }
    if (!inInput && !mod && !e.altKey) {
      if (e.key === '/') { e.preventDefault(); $('#searchInput').focus(); return; }
      if (e.key === '1') { setView('dashboard'); return; }
      if (e.key === '2') { setView('keys'); return; }
      if (e.key === '3') { setView('notifs'); return; }
      if (e.key === '4') { setView('settings'); return; }
    }
  });
}

/* ---------- demo data ---------- */
function seedDemo() {
  RT.demo = true;
  S = freshState();
  const days = n => new Date(Date.now() + n * 86400000).toISOString();
  const mk = (name, preset, url, keys) => ({ id: uid(), name, preset, baseUrl: url, auth: PRESETS[preset].auth, notes: '', createdAt: nowISO(), editedAt: nowISO(), keys });
  S.providers = [
    mk('OpenAI', 'openai', 'https://api.openai.com/v1', [
      { id: uid(), label: 'Primary', value: 'sk-demo-a1b2c3d4e5f6g7h8i9j0', status: 'valid', lastTestedAt: nowISO(), latencyMs: 143, history: [212, 187, 163, 155, 149, 143], models: ['gpt-4o','gpt-4o-mini','o3-mini','gpt-4.1','dall-e-3'], isDefault: true, notes: '', usage: { limit: 100, used: 91, unit: 'usd', expiresAt: days(5) }, createdAt: nowISO(), editedAt: nowISO() },
      { id: uid(), label: 'Backup', value: 'sk-demo-z9y8x7w6v5u4t3s2r1q0', status: 'unknown', lastTestedAt: null, latencyMs: null, history: [], models: [], isDefault: false, notes: '', usage: null, createdAt: nowISO(), editedAt: nowISO() },
    ]),
    mk('Groq', 'groq', 'https://api.groq.com/openai', [
      { id: uid(), label: 'Personal', value: 'gsk_demo_abcdef1234567890', status: 'invalid', lastTestedAt: nowISO(), latencyMs: null, history: [], models: [], isDefault: true, notes: 'Revoked', usage: null, createdAt: nowISO(), editedAt: nowISO() },
    ]),
    mk('Ollama', 'ollama', 'http://localhost:11434/v1', [
      { id: uid(), label: 'Local', value: 'ollama', status: 'valid', lastTestedAt: nowISO(), latencyMs: 8, history: [12, 9, 8, 8], models: ['llama3.2','qwen2.5','mistral-nemo'], isDefault: true, notes: '', usage: null, createdAt: nowISO(), editedAt: nowISO() },
    ]),
    mk('OpenRouter', 'openrouter', 'https://openrouter.ai/api', [
      { id: uid(), label: 'Free tier', value: 'sk-or-demo-v1-9876543210abcdef', status: 'valid', lastTestedAt: nowISO(), latencyMs: 210, history: [240, 220, 210], models: ['meta-llama/llama-3.3-70b','deepseek/deepseek-chat'], isDefault: true, notes: '', usage: { limit: 50, used: 50, unit: 'credit', expiresAt: days(-1) }, createdAt: nowISO(), editedAt: nowISO() },
    ]),
  ];
  S.activity = [
    { t: nowISO(), type: 'test', label: 'Primary' },
    { t: nowISO(), type: 'add', label: 'Backup' },
    { t: nowISO(), type: 'provAdd', name: 'Groq' },
    { t: nowISO(), type: 'copy', label: 'Primary' },
  ];
}

/* ---------- init ---------- */
async function init() {
  const bg = document.createElement('div');
  bg.className = 'aurora';
  bg.innerHTML = '<span class="a1"></span><span class="a2"></span><span class="a3"></span>';
  document.body.prepend(bg);
  const noise = document.createElement('div');
  noise.className = 'noise';
  document.body.prepend(noise);
  $('#brandLogo').innerHTML = icon('logo', 40);

  const params = new URLSearchParams(location.search);
  if (params.get('demo') === '1') {
    seedDemo();
    toast(t('toast.demoOn'), { type:'info', icon:'sparkle', timeout: 4000 });
  } else {
    await loadState();
    if (NATIVE) { try { const r = await padPath(); RT.dataPath = r && r.data; } catch {} }
    if (RT.migrated) { persist(); toast(t('toast.migrated', { n: S.providers.reduce((a,p) => a + p.keys.length, 0) }), { type:'ok', icon:'history', timeout: 3800 }); }
  }
  if (params.get('view') && ['dashboard','keys','notifs','settings'].includes(params.get('view'))) RT.view = params.get('view');
  applyAppearance();
  bindChrome();
  localizeChrome();
  const sb = $('#btnSidebar');
  if (sb) sb.title = t(isRail() ? 'sidebar.expand' : 'sidebar.collapse');
  render();
  if (RT.locked) showUnlock();
  else if (!S.providers.length && !RT.demo) toast(t('toast.welcome'), { type:'info', icon:'sparkle' });
}
init().catch(err => console.error(err));

})();

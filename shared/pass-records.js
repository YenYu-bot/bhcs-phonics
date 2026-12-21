/* Teacher pass records stay in this browser. Missing is not the same as unreadable. */
window.PassRecords = (() => {
  const key = 'bhp-passlog';
  const app = 'bhcs-phonics-passlog';
  const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const str = v => typeof v === 'string';
  const num = v => typeof v === 'number' && Number.isFinite(v);
  const optional = (v, check) => v == null || check(v);
  const strings = v => Array.isArray(v) && v.every(str);
  const part = p => obj(p) && str(p.l) && optional(p.v, num) && num(p.m) && optional(p.need, num);
  const pair = v => Array.isArray(v) && v.length === 2 && v.every(num);
  const valid = r => obj(r) && str(r.id) && !!r.id.trim() && str(r.name) && !!r.name.trim()
    && (num(r.n) || (str(r.n) && /^\d+$/.test(r.n))) && optional(r.d, str)
    && optional(r.t, num) && optional(r.title, str)
    && optional(r.parts, v => Array.isArray(v) && v.every(part))
    && optional(r.g, v => obj(v) && ['read','spell','mean','letter'].every(k => optional(v[k], pair)))
    && ['miss','missR','missM'].every(k => optional(r[k], strings));
  const messages = {
    read: '讀不到現有過關紀錄。沒有變更資料，請確認瀏覽器允許儲存後再試。',
    format: '現有過關紀錄格式異常。為了保留原始資料，已停止變更。請勿清除瀏覽器資料。',
    write: '過關紀錄沒有存成功。請確認瀏覽器允許儲存後再試。',
    changed: '過關紀錄已在別處更新。沒有變更資料，請重新確認後再試。',
    unavailable: '過關紀錄功能未載入，沒有變更資料。請重新整理後再試。'
  };
  function read() {
    let raw;
    try { raw = localStorage.getItem(key); } catch { return { error: 'read' }; }
    if (raw === null) return { raw, rows: [] };
    try {
      const rows = JSON.parse(raw);
      if (Array.isArray(rows) && rows.every(valid) && new Set(rows.map(r=>r.id)).size === rows.length) return { raw, rows };
    } catch { /* preserve the original value */ }
    return { error: 'format' };
  }
  function update(change, expected) {
    const snapshot = read();
    if (snapshot.error) return snapshot;
    if (expected && expected.raw !== snapshot.raw) return { error: 'changed' };
    const rows = change(snapshot.rows);
    if (!Array.isArray(rows) || !rows.every(valid)) return { error: 'format' };
    // Best-effort conflict check; localStorage does not offer atomic compare-and-set.
    let raw;
    try { raw = localStorage.getItem(key); } catch { return { error: 'read' }; }
    if (raw !== snapshot.raw) return { error: 'changed' };
    try { localStorage.setItem(key, JSON.stringify(rows)); } catch { return { error: 'write' }; }
    return { rows };
  }
  function parseBackup(text) {
    let doc;
    try { doc = JSON.parse(text); } catch { return null; }
    const rows = Array.isArray(doc) ? doc : obj(doc) && doc.app === app && doc.v === 1 ? doc.records : null;
    return Array.isArray(rows) && rows.every(valid) ? rows : null;
  }
  return Object.freeze({app, read, update, parseBackup, messages: Object.freeze(messages)});
})();

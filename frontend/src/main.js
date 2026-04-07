import './style.css';
import {
  GetReminders, AddReminder, DeleteReminder,
  DismissReminder, ClearHistory, GetSystemSounds, PlaySound
} from '../wailsjs/go/main/App';
import { EventsOn } from '../wailsjs/runtime/runtime';

/* ═══════════════════════════════════════════════
   i18n
═══════════════════════════════════════════════ */
const STRINGS = {
  en: {
    appTitle:      'MATRIX REMINDER',
    settings:      'SETTINGS',
    sound:         'ALERT SOUND',
    test:          'TEST',
    scheduledTasks:'> SCHEDULED TASKS',
    historicalTasks:'> HISTORICAL TASKS',
    addBtn:        '[ + ADD REMINDER ]',
    keyHint:       'n = new \u00a0|\u00a0 del = delete \u00a0|\u00a0 esc = cancel',
    noTasks:       'NO ACTIVE REMINDERS',
    noTasksSub:    'Press [ + ADD ] to initialize a new task',
    noHistory:     'NO HISTORICAL RECORDS',
    clearHistory:  '[ CLEAR ]',
    newTask:       '>> INITIALIZE NEW TASK <<',
    labelTitle:    '\u25b8 TITLE',
    labelTime:     '\u25b8 TRIGGER TIME',
    labelDesc:     '\u25b8 DESCRIPTION',
    optional:      '(optional)',
    phTitle:       'Task identifier...',
    phDesc:        'Additional data...',
    confirm:       '[ CONFIRM ]',
    cancel:        '[ CANCEL ]',
    alertTag:      '>> REMINDER TRIGGERED <<',
    dismiss:       '[ PRESS ANY KEY TO DISMISS ]',
    del:           '[ DEL ]',
    errNoTitle:    'Title cannot be empty',
    errFuture:     'Trigger time must be in the future',
  },
  zh: {
    appTitle:      'MATRIX 提醒器',
    settings:      '设置',
    sound:         '提示音',
    test:          '试听',
    scheduledTasks:'> 待执行任务',
    historicalTasks:'> 历史任务',
    addBtn:        '[ + 添加提醒 ]',
    keyHint:       'n = 新建 \u00a0|\u00a0 del = 删除 \u00a0|\u00a0 esc = 取消',
    noTasks:       '暂无待执行提醒',
    noTasksSub:    '点击 [ + 添加提醒 ] 创建新任务',
    noHistory:     '暂无历史记录',
    clearHistory:  '[ 清空 ]',
    newTask:       '>> 新建提醒任务 <<',
    labelTitle:    '\u25b8 标题',
    labelTime:     '\u25b8 触发时间',
    labelDesc:     '\u25b8 描述',
    optional:      '（可选）',
    phTitle:       '任务标识...',
    phDesc:        '附加信息...',
    confirm:       '[ 确认 ]',
    cancel:        '[ 取消 ]',
    alertTag:      '>> 提醒已触发 <<',
    dismiss:       '[ 按任意键关闭 ]',
    del:           '[ 删 ]',
    errNoTitle:    '标题不能为空',
    errFuture:     '触发时间必须是未来时刻',
  }
};

let lang = localStorage.getItem('matrix-lang') || 'en';

function t(key) { return STRINGS[lang][key] || STRINGS.en[key] || key; }

function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const key = el.getAttribute('data-i18n-ph');
    el.placeholder = t(key);
  });
  document.getElementById('lang-btn').textContent = lang === 'en' ? 'EN' : '中';
}

document.getElementById('lang-btn').addEventListener('click', () => {
  lang = lang === 'en' ? 'zh' : 'en';
  localStorage.setItem('matrix-lang', lang);
  applyI18n();
  renderAll();
});

/* ═══════════════════════════════════════════════
   MATRIX RAIN
═══════════════════════════════════════════════ */
const CHARS = 'ｦｧｨｩｪｫｬｭｮｯｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ABCDEFGHZ:."=*+-<>';
const canvas = document.getElementById('matrix-rain');
const ctx    = canvas.getContext('2d');
let columns  = [];

function initRain() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  const cols = Math.floor(canvas.width / 14);
  columns = Array.from({ length: cols }, () => ({
    y:     -Math.random() * canvas.height,
    speed: 14 * (0.5 + Math.random() * 1.5),
    tail:  Math.floor(8 + Math.random() * 14),
    chars: Array.from({ length: 40 }, () => CHARS[Math.floor(Math.random()*CHARS.length)]),
    frame: 0,
  }));
}

let lastRain = 0;
function drawRain(ts) {
  if (ts - lastRain >= 40) {
    lastRain = ts;
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = '14px "Courier New",monospace';
    columns.forEach((col, i) => {
      const x = i * 14;
      col.chars.forEach((ch, j) => {
        const cy = col.y - j * 14;
        if (cy < 0 || cy > canvas.height) return;
        if (j === 0) ctx.fillStyle = '#FFF';
        else {
          const ratio = j / col.tail;
          const a = Math.max(0, 1 - ratio);
          ctx.fillStyle = `rgba(0,${Math.floor(200+55*(1-ratio))},${Math.floor(65*(1-ratio))},${a})`;
        }
        ctx.fillText(ch, x, cy);
      });
      col.frame++;
      if (col.frame % 3 === 0) col.chars[0] = CHARS[Math.floor(Math.random()*CHARS.length)];
      col.y += col.speed * 0.016 * 60;
      if (col.y - col.tail * 14 > canvas.height) {
        col.y = -Math.random() * canvas.height * 0.5;
        col.speed = 14 * (0.5 + Math.random() * 1.5);
        col.tail  = Math.floor(8 + Math.random() * 14);
      }
    });
  }
  requestAnimationFrame(drawRain);
}
window.addEventListener('resize', initRain);
initRain();
requestAnimationFrame(drawRain);

/* ═══════════════════════════════════════════════
   CLOCK
═══════════════════════════════════════════════ */
const clockEl = document.getElementById('header-clock');
function tick() {
  const n = new Date(), p = n => String(n).padStart(2,'0');
  clockEl.textContent = `${p(n.getHours())}:${p(n.getMinutes())}:${p(n.getSeconds())}`;
}
tick(); setInterval(tick, 1000);

/* ═══════════════════════════════════════════════
   SETTINGS
═══════════════════════════════════════════════ */
const settingsPanel = document.getElementById('settings-panel');
const soundSelect   = document.getElementById('sound-select');

let selectedSound = localStorage.getItem('matrix-sound') || 'Glass';

async function initSounds() {
  try {
    const sounds = await GetSystemSounds();
    soundSelect.innerHTML = sounds.map(s =>
      `<option value="${s}" ${s===selectedSound?'selected':''}>${s}</option>`
    ).join('');
  } catch(e) { console.error(e); }
}

soundSelect.addEventListener('change', () => {
  selectedSound = soundSelect.value;
  localStorage.setItem('matrix-sound', selectedSound);
});

document.getElementById('btn-test-sound').addEventListener('click', () => {
  PlaySound(selectedSound).catch(console.error);
});

document.getElementById('settings-btn').addEventListener('click', (e) => {
  e.stopPropagation();
  settingsPanel.classList.toggle('hidden');
});

document.addEventListener('click', (e) => {
  if (!settingsPanel.contains(e.target) && e.target.id !== 'settings-btn') {
    settingsPanel.classList.add('hidden');
  }
});

/* ═══════════════════════════════════════════════
   iOS-style DRUM PICKER
═══════════════════════════════════════════════ */
const ITEM_H = 44;
const VISIBLE = 5;
const PAD = Math.floor(VISIBLE / 2); // 2

class DrumCol {
  constructor(el, values, initial) {
    this.el = el;
    this.values = values;
    this.build(initial);
  }

  build(initial) {
    this.el.innerHTML = '';
    // top padding
    for (let i = 0; i < PAD; i++) this.el.appendChild(this._pad());
    this.values.forEach(v => {
      const item = document.createElement('div');
      item.className = 'drum-item';
      item.textContent = String(v).padStart(2, '0');
      item.style.scrollSnapAlign = 'center';
      this.el.appendChild(item);
    });
    // bottom padding
    for (let i = 0; i < PAD; i++) this.el.appendChild(this._pad());

    const idx = this.values.indexOf(initial);
    this.el.scrollTop = (idx >= 0 ? idx : 0) * ITEM_H;

    // Highlight selected on scroll
    this.el.addEventListener('scroll', () => this._highlight(), { passive: true });
    this._highlight();
  }

  _pad() {
    const d = document.createElement('div');
    d.className = 'drum-item';
    d.style.scrollSnapAlign = 'center';
    return d;
  }

  _highlight() {
    const idx = Math.round(this.el.scrollTop / ITEM_H);
    this.el.querySelectorAll('.drum-item').forEach((item, i) => {
      const dist = Math.abs(i - PAD - idx);
      // Use only color (no opacity) so gradient handles edge fading
      if (dist === 0) {
        item.style.color = '#00FF41';   // bright green
        item.style.fontSize = '1.15rem';
        item.style.fontWeight = 'bold';
      } else if (dist === 1) {
        item.style.color = '#008F11';   // mid green
        item.style.fontSize = '0.95rem';
        item.style.fontWeight = 'normal';
      } else {
        item.style.color = '#003B00';   // dim green
        item.style.fontSize = '0.85rem';
        item.style.fontWeight = 'normal';
      }
    });
  }

  getValue() {
    const idx = Math.round(this.el.scrollTop / ITEM_H);
    return this.values[Math.max(0, Math.min(idx, this.values.length - 1))];
  }

  setValue(val, smooth = false) {
    const idx = this.values.indexOf(val);
    if (idx >= 0) this.el.scrollTo({ top: idx * ITEM_H, behavior: smooth ? 'smooth' : 'auto' });
  }

  setValues(values, keepVal) {
    const keep = keepVal !== undefined ? keepVal : this.getValue();
    this.values = values;
    this.build(values.includes(keep) ? keep : values[0]);
  }
}

let drums = {};

function initDrums() {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 5);

  const years   = range(now.getFullYear(), now.getFullYear() + 5);
  const months  = range(1, 12);
  const hours   = range(0, 23);
  const minutes = range(0, 59);

  drums.year   = new DrumCol(document.getElementById('drum-year'),   years,   now.getFullYear());
  drums.month  = new DrumCol(document.getElementById('drum-month'),  months,  now.getMonth()+1);
  drums.day    = new DrumCol(document.getElementById('drum-day'),    daysFor(now.getFullYear(), now.getMonth()+1), now.getDate());
  drums.hour   = new DrumCol(document.getElementById('drum-hour'),   hours,   now.getHours());
  drums.minute = new DrumCol(document.getElementById('drum-minute'), minutes, now.getMinutes());

  // When year/month change, refresh days
  ['drum-year','drum-month'].forEach(id => {
    document.getElementById(id).addEventListener('scroll', () => {
      setTimeout(refreshDays, 120);
    }, { passive: true });
  });
}

function refreshDays() {
  const y = drums.year.getValue();
  const m = drums.month.getValue();
  const days = daysFor(y, m);
  const curDay = drums.day.getValue();
  drums.day.setValues(days, curDay <= days.length ? curDay : days.length);
}

function range(from, to) {
  const arr = [];
  for (let i = from; i <= to; i++) arr.push(i);
  return arr;
}

function daysFor(year, month) {
  return range(1, new Date(year, month, 0).getDate());
}

function getDrumTime() {
  const pad = n => String(n).padStart(2,'0');
  const y = drums.year.getValue(), m = drums.month.getValue(),
        d = drums.day.getValue(),  h = drums.hour.getValue(),
        min = drums.minute.getValue();
  return `${y}-${pad(m)}-${pad(d)} ${pad(h)}:${pad(min)}`;
}

/* ═══════════════════════════════════════════════
   REMINDER STATE & RENDER
═══════════════════════════════════════════════ */
let reminders  = [];
let selectedId = null;

const activeListEl  = document.getElementById('active-list');
const historyListEl = document.getElementById('history-list');
const emptyActiveEl = document.getElementById('empty-active');
const emptyHistoryEl= document.getElementById('empty-history');
const historyCountEl= document.getElementById('history-count');
const collapseArrow = document.getElementById('collapse-arrow');
let historyOpen = false;

function timeUntil(isoStr) {
  const diff = new Date(isoStr) - Date.now();
  if (diff <= 0) return { text: lang==='zh'?'[已过期]':'[OVERDUE]', cls:'overdue' };
  const s=Math.floor(diff/1000), m=Math.floor(s/60), h=Math.floor(m/60), d=Math.floor(h/24);
  if (d>0) return { text:`${d}d ${h%24}h`, cls:'' };
  if (h>0) return { text:`${h}h ${m%60}m`, cls:'' };
  if (m>0) return { text:`${m}m ${s%60}s`, cls:'' };
  return { text:`${s}s`, cls:'' };
}

function fmtDate(isoStr) {
  const t = new Date(isoStr), p = n=>String(n).padStart(2,'0');
  return `${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())} ${p(t.getHours())}:${p(t.getMinutes())}`;
}

function escHtml(s='') {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function makeItem(r, isHistory) {
  const item = document.createElement('div');
  item.className = 'reminder-item' + (r.id===selectedId?' selected':'');
  item.dataset.id = r.id;

  let ctdText, ctdCls;
  if (r.status==='triggered') { ctdText='[TRIGGERED]'; ctdCls='triggered'; }
  else if (r.status==='dismissed') { ctdText='[DISMISSED]'; ctdCls='dismissed'; }
  else { const u=timeUntil(r.trigger_at); ctdText=u.text; ctdCls=u.cls; }

  item.innerHTML = `
    <span class="ri-prefix">${r.id===selectedId?'▶':'·'}</span>
    <div class="ri-body">
      <div class="ri-title ${r.status!=='pending'?r.status:''}">${escHtml(r.title)}</div>
      <div class="ri-meta">
        <span>${fmtDate(r.trigger_at)}</span>
        <span class="ri-countdown ${ctdCls}">${ctdText}</span>
        ${r.description?`<span>${escHtml(r.description)}</span>`:''}
      </div>
    </div>
    <button class="ri-delete" data-id="${r.id}">${t('del')}</button>
  `;

  item.addEventListener('click', e => {
    if (e.target.classList.contains('ri-delete')) return;
    selectedId = r.id; renderAll();
  });
  item.querySelector('.ri-delete').addEventListener('click', () => doDelete(r.id));
  return item;
}

function renderAll() {
  // Remove old items
  activeListEl.querySelectorAll('.reminder-item').forEach(e=>e.remove());
  historyListEl.querySelectorAll('.reminder-item').forEach(e=>e.remove());

  const active  = reminders.filter(r => r.status === 'pending');
  const history = reminders.filter(r => r.status !== 'pending');

  emptyActiveEl.style.display  = active.length  ? 'none' : 'flex';
  emptyHistoryEl.style.display = history.length ? 'none' : 'flex';
  historyCountEl.textContent   = history.length ? `(${history.length})` : '';

  active.forEach(r  => activeListEl.insertBefore(makeItem(r,false), emptyActiveEl));
  history.forEach(r => historyListEl.insertBefore(makeItem(r,true), emptyHistoryEl));

  // i18n refresh
  applyI18n();
}

// Auto-refresh countdowns
setInterval(renderAll, 1000);

async function loadReminders() {
  try { reminders = await GetReminders() || []; renderAll(); }
  catch(e) { console.error(e); }
}

async function doDelete(id) {
  try {
    reminders = await DeleteReminder(id) || [];
    if (selectedId===id) selectedId=null;
    renderAll();
  } catch(e) { console.error(e); }
}

/* ── History panel toggle ── */
document.getElementById('history-toggle').addEventListener('click', (e) => {
  if (e.target.id==='btn-clear-history') return;
  historyOpen = !historyOpen;
  historyListEl.style.display = historyOpen ? 'block' : 'none';
  collapseArrow.classList.toggle('open', historyOpen);
});

document.getElementById('btn-clear-history').addEventListener('click', async (e) => {
  e.stopPropagation();
  try { reminders = await ClearHistory() || []; renderAll(); }
  catch(e) { console.error(e); }
});

/* ═══════════════════════════════════════════════
   ADD MODAL
═══════════════════════════════════════════════ */
const addModal   = document.getElementById('add-modal');
const inputTitle = document.getElementById('input-title');
const inputDesc  = document.getElementById('input-desc');
const formError  = document.getElementById('form-error');

function openModal() {
  formError.classList.add('hidden');
  inputTitle.value = '';
  inputDesc.value  = '';
  // Reset drum to now+5min
  const now = new Date(); now.setMinutes(now.getMinutes()+5);
  drums.year.setValue(now.getFullYear());
  drums.month.setValue(now.getMonth()+1, true);
  refreshDays();
  setTimeout(()=>{
    drums.day.setValue(now.getDate(), true);
    drums.hour.setValue(now.getHours(), true);
    drums.minute.setValue(now.getMinutes(), true);
  }, 50);
  addModal.classList.remove('hidden');
  setTimeout(() => inputTitle.focus(), 80);
}

function closeModal() { addModal.classList.add('hidden'); }

document.getElementById('add-btn').addEventListener('click', openModal);
document.getElementById('btn-cancel').addEventListener('click', closeModal);
document.getElementById('btn-confirm').addEventListener('click', submitForm);

inputTitle.addEventListener('keydown', e => { if (e.key==='Enter') inputDesc.focus(); });
inputDesc.addEventListener('keydown',  e => { if (e.key==='Enter') submitForm(); });

async function submitForm() {
  const title = inputTitle.value.trim();
  if (!title) { showErr(t('errNoTitle')); inputTitle.focus(); return; }

  const timeStr = getDrumTime();
  if (new Date(timeStr) <= new Date()) { showErr(t('errFuture')); return; }

  formError.classList.add('hidden');
  try {
    const r = await AddReminder(title, timeStr, inputDesc.value.trim());
    reminders.push(r);
    renderAll();
    closeModal();
  } catch(e) { showErr(e || t('errFuture')); }
}

function showErr(msg) {
  formError.textContent = '✗ ' + msg;
  formError.classList.remove('hidden');
}

/* ═══════════════════════════════════════════════
   ALERT
═══════════════════════════════════════════════ */
const alertOverlay = document.getElementById('alert-overlay');
const alertTitle   = document.getElementById('alert-title');
const alertTime    = document.getElementById('alert-time');
const alertDesc    = document.getElementById('alert-desc');
const alertAscii   = document.getElementById('alert-ascii');

const ASCII_LOGO = `
 ██╗    ██╗ █████╗ ██████╗ ███╗   ██╗██╗███╗   ██╗ ██████╗
 ██║    ██║██╔══██╗██╔══██╗████╗  ██║██║████╗  ██║██╔════╝
 ██║ █╗ ██║███████║██████╔╝██╔██╗ ██║██║██╔██╗ ██║██║  ███╗
 ██║███╗██║██╔══██║██╔══██╗██║╚██╗██║██║██║╚██╗██║██║   ██║
 ╚███╔███╔╝██║  ██║██║  ██║██║ ╚████║██║██║ ╚████║╚██████╔╝
  ╚══╝╚══╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝╚═╝╚═╝  ╚═══╝ ╚═════╝`;

let currentAlertId = null;
let glitchTimer    = null;

function showAlert(r) {
  currentAlertId = r.id;
  alertAscii.textContent = ASCII_LOGO;
  alertTitle.textContent = r.title;
  alertTime.textContent  = '⏱ ' + fmtDate(r.trigger_at);
  alertDesc.textContent  = r.description || '';
  alertOverlay.classList.remove('hidden');

  // Play sound
  PlaySound(selectedSound).catch(console.error);

  // Glitch title
  const orig = r.title;
  let frame = 0;
  clearInterval(glitchTimer);
  glitchTimer = setInterval(() => {
    frame++;
    const intensity = Math.max(0, 0.7 - frame*0.015);
    if (intensity <= 0) { clearInterval(glitchTimer); alertTitle.textContent = orig; return; }
    alertTitle.textContent = [...orig].map(ch =>
      Math.random()<intensity ? CHARS[Math.floor(Math.random()*CHARS.length)] : ch
    ).join('');
  }, 80);
}

async function dismissAlert() {
  clearInterval(glitchTimer);
  alertOverlay.classList.add('hidden');
  if (currentAlertId) {
    try { reminders = await DismissReminder(currentAlertId)||[]; renderAll(); }
    catch(e) { console.error(e); }
    currentAlertId = null;
  }
}

document.getElementById('btn-dismiss').addEventListener('click', dismissAlert);

/* ═══════════════════════════════════════════════
   KEYBOARD
═══════════════════════════════════════════════ */
document.addEventListener('keydown', e => {
  // Alert takes priority
  if (!alertOverlay.classList.contains('hidden')) { dismissAlert(); return; }
  if (!addModal.classList.contains('hidden')) {
    if (e.key==='Escape') closeModal();
    return;
  }
  if (e.key==='n') openModal();
  if ((e.key==='d'||e.key==='Delete') && selectedId) doDelete(selectedId);
  if (e.key==='Escape') selectedId=null, renderAll();
});

/* ═══════════════════════════════════════════════
   WAILS EVENTS
═══════════════════════════════════════════════ */
EventsOn('reminder:due', (r) => {
  const idx = reminders.findIndex(x => x.id===r.id);
  if (idx>=0) reminders[idx]=r; else reminders.push(r);
  renderAll();
  showAlert(r);
});

/* ═══════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════ */
applyI18n();
initDrums();
initSounds();
loadReminders();

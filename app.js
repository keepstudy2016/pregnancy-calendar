const DAY = 86400000;
const due = Date.UTC(2027, 2, 20);
const base = due - 280 * DAY;
const start = base + 126 * DAY;
const beijingOffset = 8 * 3600000;
const dueInstant = due - beijingOffset;

// Checklist positions are part of the existing local storage keys.
const rows = [
  ['确认结构超声预约时间。', '留意初次胎动，常见于孕 16 至 24 周。', '整理筛查报告和产检问题。'],
  ['核对结构超声的时间和准备要求。', '经医生确认后，选择舒适的步行活动。', '记下影响生活的不适，产检时说明。'],
  ['按预约做结构超声。', '与医生确认报告是否需要复查。', '运动时补水，避免过热。'],
  ['若尚未做结构超声，联系医院安排。', '若还没感觉到胎动，产检时告诉医生。', '为每天留出休息时间。'],
  ['记下不适及出现的时间。', '按医嘱使用补充剂，避免重复用量。', '和家人商量日常分工。'],
  ['询问糖尿病筛查安排，常见于孕 24 至 28 周。', '向医院确认空腹要求和检查流程。', '保存产科联系电话。'],
  ['按医院安排做糖尿病筛查。', '满 24 周仍从未感觉胎动，联系产科评估。', '胎动明显减少或停止，立即联系产科。'],
  ['核对糖耐预约；拿到结果后，确认是否需要复查。', '列出药物和补充剂，复诊时核对。', '和伴侣或家人聊聊近期情绪。'],
  ['若尚未筛查，向产科确认糖耐日期。', '留意宝宝平时的胎动规律。', '活动间留出休息；不适时停下并咨询。'],
  ['核对孕 24 至 28 周的检查结果。', '向医生确认孕晚期产检安排。', '收好医院地址、电话和就诊资料。'],
  ['从 28 周起侧卧入睡，平躺醒来时转回侧卧。', '熟悉平时的胎动，明显变化时立即联系产科。', '按医嘱复查血压、尿液或血液项目。'],
  ['侧卧时可用枕头支撑身体。', '疲劳影响生活时，及时告诉医生。', '胎动异常时联系产科，家用胎心仪无法代替评估。'],
  ['了解入院流程和陪产规则。', '记下想咨询的分娩镇痛问题。', '胎动明显减少时，立即联系产科。'],
  ['带上问题清单参加产检。', '和家人安排产后休息、做饭和照护。', '了解医院的孕妇课程或喂养支持。'],
  ['整理待产包，装好证件和产检资料。', '临近分娩也要留意胎动，明显减少时及时就医。', '询问是否需要生长超声。'],
  ['核对待产包里的证件和报告。', '安排去医院的路线和陪同人。', '持续严重头痛或视物异常，立即联系产科。'],
  ['与产科讨论分娩、镇痛和喂养计划。', '询问是否需要 B 族链球菌（GBS）筛查。', '记下下次产检要问的问题。'],
  ['确认下次产检和 GBS 筛查安排。', '确认宫缩、破水或出血时如何联系医院。', '未满 37 周出现疑似临产症状，立即联系产科。'],
  ['按当地医院流程做 GBS 筛查。', '与医生确认胎位及后续安排。', '核对待产包、交通和家人联系方式。'],
  ['按时产检，胎动明显变化时及时评估。', '若 GBS 阳性，确认分娩时的处理方案。', '避免自行用药、用草药或其他方法催产。'],
  ['确认何时入院，尤其是疑似破水时。', '和陪同人核对分娩计划。', '焦虑时，向家人或医护人员说出担忧。'],
  ['按预约监测，留意平时的胎动。', '确认临近或超过预产期的随访安排。', '出现警示症状时及时就医。'],
  ['今天满 40 周，预产日是估计日期。', '尚未分娩时，按医嘱复诊并讨论下一步。', '出血、流水或胎动减少时，及时联系产科。']
];

const $ = selector => document.querySelector(selector);
const dayNumber = t => new Date(t).getUTCDate();
const month = t => new Date(t).getUTCMonth() + 1;
const short = t => month(t) + '月' + dayNumber(t) + '日';
const iso = t => new Date(t).toISOString().slice(0, 10);
const gest = t => Math.floor((t - base) / DAY);
const week = t => Math.floor(gest(t) / 7);
const bounded = t => Math.min(due, Math.max(start, t));
const monday = t => t - (new Date(t).getUTCDay() + 6) % 7 * DAY;
const beijingDay = now => Math.floor((now + beijingOffset) / DAY) * DAY;
const weekdays = '日一二三四五六';
const weekday = t => '周' + weekdays[new Date(t).getUTCDay()];
const year = t => new Date(t).getUTCFullYear();
const viewFor = t => Math.max(monday(start), Math.min(monday(due) - 14 * DAY, monday(t)));

const appointments = [
  {date: Date.UTC(2026, 10, 19), title: '三级超声', compact: '超声', note: '具体时间和准备要求以医院通知为准。'},
  {
    date: Date.UTC(2026, 11, 19), title: '糖耐检查', compact: '糖耐',
    note: '12 月 18 日晚上 8 点后禁食',
    prep: {
      date: Date.UTC(2026, 11, 18), hour: 20, title: '禁食',
      summary: '晚上 8 点后禁食', note: '晚上 8 点后禁食，准备次日糖耐检查。'
    }
  }
];
const steps = visit => visit.prep ? [visit.prep, visit] : [visit];
const events = appointments.flatMap(steps);
const eventOn = t => events.find(event => event.date === t);
const prepStarted = (prep, now) => prep && now >= prep.date - beijingOffset + prep.hour * 3600000;
let today = beijingDay(Date.now());
let selected = bounded(today);
let viewStart = viewFor(selected);

// Merge only the keys edited here. Never replace unreadable browser data with {}.
const storageKey = 'spring-calendar-v1';
const pending = new Map();
let saved = {};
function readSaved() {
  const raw = localStorage.getItem(storageKey);
  if (raw === null) return {};
  const data = JSON.parse(raw);
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new TypeError('Invalid calendar data');
  return data;
}
function storageStatus(message, failed = false) {
  const status = $('#save-status');
  if (status.textContent !== message) status.textContent = message;
  status.classList.toggle('failed', failed);
}
try {
  saved = readSaved();
} catch {
  storageStatus('无法读取本地记录，请勿刷新，随记请另行留存。', true);
}
function persist(key, value) {
  saved[key] = value;
  pending.set(key, value);
  try {
    const merged = {...readSaved(), ...Object.fromEntries(pending)};
    localStorage.setItem(storageKey, JSON.stringify(merged));
    pending.clear();
    saved = merged;
    storageStatus('已保存 · 仅在当前浏览器可见');
  } catch {
    storageStatus('未能保存，刷新后会丢失本次修改。请复制随记留存。', true);
  }
}

function selectDate(t) {
  selected = bounded(t);
  if (selected < viewStart || selected > viewStart + 20 * DAY) viewStart = viewFor(selected);
  renderSelection();
}
function focusDay() {
  $('#grid [aria-pressed="true"]').focus({preventScroll: true});
}

function renderOverview(now) {
  $('#today-date').dateTime = iso(today);
  $('#today-date').textContent = short(today) + ' · 星期' + weekdays[new Date(today).getUTCDay()];
  $('#current').innerHTML = today < start ? '日历尚未开始' : today > due ? '已过预产期' :
    `<b>${week(today)}</b>周 <b>${gest(today) % 7}</b>天<small>共 ${gest(today)} 天</small>`;
  $('#today').textContent = today < start ? '起始日' : today > due ? '预产日' : '今天';
  const next = appointments.find(event => event.date >= today) || appointments.at(-1);
  const days = (next.date - today) / DAY;
  const isPrepDay = next.prep?.date === today;
  let label = `下次产检 · 还有 ${days} 天`;
  let note = next.note;
  if (days < 0) {
    label = `${year(next.date)} 年 · 上次预约`;
    note = '暂未记录下一次产检';
  } else if (days === 0) {
    label = '今天产检';
    if (next.prep) note = '查看预约与准备记录';
  } else if (isPrepDay) {
    label = prepStarted(next.prep, now) ? '明天产检 · 已到准备时间' : '明天产检 · 今天准备';
  } else if (days === 1) {
    label = '明天产检';
  }
  $('#appointment').classList.toggle('history', days < 0);
  $('#appointment-label').textContent = label;
  $('#appointment-month').textContent = month(next.date) + ' 月';
  $('#appointment-day').textContent = dayNumber(next.date);
  $('#appointment-weekday').textContent = weekday(next.date);
  $('#appointment-title').textContent = next.title;
  $('#appointment-note').textContent = note;
  $('#appointment').onclick = () => {
    selectDate(isPrepDay ? next.prep.date : next.date);
    const panel = $('#event-detail');
    panel.focus({preventScroll: true});
    panel.scrollIntoView({block: 'nearest'});
  };
}

function renderGrid() {
  const end = viewStart + 20 * DAY;
  $('#years').textContent = year(viewStart) === year(end) ? year(end) : year(viewStart) + '–' + year(end);
  $('#month-title').textContent = short(viewStart) + ' – ' + (month(end) === month(viewStart) ? dayNumber(end) + '日' : short(end));
  $('#prev').disabled = week(selected) <= week(start);
  $('#next').disabled = selected >= due;
  const grid = $('#grid');
  const days = document.createDocumentFragment();
  for (let i = 0; i < 21; i++) {
    const date = viewStart + i * DAY;
    const valid = bounded(date) === date;
    const event = eventOn(date);
    const button = document.createElement('button');
    button.className = 'day';
    button.disabled = !valid;
    button.tabIndex = date === selected ? 0 : -1;
    button.classList.toggle('past', date < today);
    button.classList.toggle('inweek', valid && week(date) === week(selected));
    button.classList.toggle('selected', date === selected);
    button.classList.toggle('today', date === today);
    button.classList.toggle('has-event', Boolean(event));
    button.setAttribute('aria-pressed', String(date === selected));
    if (date === today) button.setAttribute('aria-current', 'date');
    button.setAttribute('aria-label', [
      iso(date), weekday(date), valid && `孕${week(date)}周${gest(date) % 7}天`,
      date === due && '预产期', date === today && '今天', event && date < today && '历史记录',
      event?.title, event?.note
    ].filter(Boolean).join(' '));
    const marker = event?.compact || event?.title || (date === due ? '预产期' : date === today ? '今天' :
      valid && gest(date) % 7 === 0 ? `${week(date)}周` : '');
    button.innerHTML = `<span class="num">${dayNumber(date)}</span><small>${marker}</small>`;
    button.onclick = () => { selectDate(date); focusDay(); };
    days.append(button);
  }
  grid.replaceChildren(days);
}

$('#grid').onkeydown = e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const delta = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7}[e.key];
  let date;
  if (e.key === 'Home') date = monday(selected);
  else if (e.key === 'End') date = monday(selected) + 6 * DAY;
  else if (delta) date = selected + delta * DAY;
  else return;
  e.preventDefault();
  selectDate(date);
  $('#grid [aria-pressed="true"]').focus();
};

// A preparation reminder and the visit can straddle two pregnancy weeks.
function renderSchedule() {
  const panel = $('#event-detail');
  const schedule = appointments
    .filter(visit => steps(visit).some(item => week(item.date) === week(selected)))
    .flatMap(steps);
  panel.hidden = !schedule.length;
  panel.replaceChildren();
  for (const item of schedule) {
    const row = document.createElement('button');
    const isSelected = item.date === selected;
    row.className = 'visit-row';
    row.classList.toggle('past', item.date < today);
    row.setAttribute('aria-pressed', String(isSelected));
    const status = item.date < today ? '已过' : item.date === today ? '今天' : isSelected ? '已选' : '查看';
    const label = item.summary || item.title;
    row.innerHTML = `<time datetime="${iso(item.date)}">${month(item.date)}/${dayNumber(item.date)} <small>${weekday(item.date)}</small></time>
      <span class="node" aria-hidden="true"></span><span class="step">${label}</span><small class="state">${status}</small>`;
    row.onclick = () => {
      selectDate(item.date);
      focusDay();
      $('#grid [aria-pressed="true"]').scrollIntoView({block: 'nearest'});
    };
    panel.append(row);
    if (!item.prep && !item.summary) {
      const note = document.createElement('p');
      note.className = 'caption';
      note.textContent = item.note;
      panel.append(note);
    }
  }
}

function renderProgress() {
  const count = $('#tasks').querySelectorAll(':checked').length;
  const total = rows[week(selected) - 18].length;
  $('#task-progress').textContent = `已完成 ${count}/${total}`;
}
function renderSelection() {
  renderGrid();
  renderSchedule();
  const w = week(selected);
  $('#week-picker').value = String(w);
  $('#selected-date').textContent = `${short(selected)} ${weekday(selected)} · 孕 ${w} 周 ${gest(selected) % 7} 天`;
  $('#tasks').innerHTML = rows[w - 18].map((task, i) => {
    const key = w + '-' + i;
    return `<label class="task"><input type="checkbox" data-key="${key}" ${saved[key] ? 'checked' : ''}><span>${task}</span></label>`;
  }).join('');
  renderProgress();
  $('#note').value = typeof saved['note' + w] === 'string' ? saved['note' + w] : '';
  $('#journal summary').textContent = saved['note' + w] ? '本周随记 · 已记录' : '本周随记';
}
$('#tasks').onchange = e => {
  persist(e.target.dataset.key, e.target.checked);
  renderProgress();
};
$('#note').oninput = e => {
  $('#journal summary').textContent = e.target.value ? '本周随记 · 已记录' : '本周随记';
  persist('note' + week(selected), e.target.value);
};
for (let w = 18; w <= 40; w++) $('#week-picker').add(new Option('孕 ' + w + ' 周', w));
$('#week-picker').onchange = e => {
  const first = base + Number(e.target.value) * 7 * DAY;
  viewStart = viewFor(first);
  selectDate(first);
};
function moveView(days) {
  viewStart = viewFor(viewStart + days * DAY);
  selectDate(selected + days * DAY);
}
$('#prev').onclick = () => moveView(-7);
$('#next').onclick = () => moveView(7);
$('#today').onclick = () => { viewStart = viewFor(bounded(today)); selectDate(today); };

function preparePrint() {
  $('#printall').innerHTML = '<h1>春日来信 · 孕期周历</h1><p>预产期 2027 年 3 月 20 日</p>' + rows.map((tasks, i) => {
    const first = start + i * 7 * DAY;
    const last = Math.min(due, first + 6 * DAY);
    const schedule = events.filter(e => e.date >= first && e.date <= last).sort((a,b) => a.date - b.date);
    return `<section><h2>孕 ${i + 18} 周 · ${short(first)} — ${short(last)}</h2>
      ${schedule.map(e => `<p>${short(e.date)} · ${e.title} · ${e.note}</p>`).join('')}
      <ul>${tasks.map(s => `<li>${s}</li>`).join('')}</ul></section>`;
  }).join('') + $('.urgent').outerHTML;
}
window.addEventListener('beforeprint', preparePrint);
$('#print').onclick = () => { preparePrint(); window.print(); };
let lastTick;
function tick(now = Date.now()) {
  const day = beijingDay(now);
  const prepChanged = appointments.some(({prep}) => prep?.date === day &&
    prepStarted(prep, now) !== prepStarted(prep, lastTick));
  if (day !== today || lastTick === undefined) {
    // Do not switch the note being edited into a new pregnancy week at midnight.
    const editing = document.activeElement === $('#note');
    const follow = selected === bounded(today) && !editing;
    today = day;
    renderOverview(now);
    if (follow) {
      selected = bounded(today);
      viewStart = viewFor(selected);
    }
    if (editing) {
      renderGrid();
      renderSchedule();
    } else renderSelection();
  } else if (prepChanged) {
    renderOverview(now);
  }
  lastTick = now;
  const seconds = Math.max(0, Math.ceil((dueInstant - now) / 1000));
  const clock = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
    .map(n => String(n).padStart(2, '0')).join(':');
  $('#remaining').textContent = today > due ? `已过 ${(today - due) / DAY} 天` :
    today === due ? '今天是预产日' : `还剩 ${Math.floor(seconds / 86400)} 天 ${clock}`;
}
tick();
setInterval(tick, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
window.addEventListener('pageshow', () => tick());

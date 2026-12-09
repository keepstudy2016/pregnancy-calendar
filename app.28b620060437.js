const DAY = 86400000;
const due = Date.UTC(2027, 2, 20);
const base = due - 280 * DAY;
const start = base + 126 * DAY;
const dueInstant = Date.parse('2027-03-20T00:00:00+08:00');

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
const beijingDay = now => Math.floor((now + 8 * 3600000) / DAY) * DAY;
const weekdays = '日一二三四五六';
const appointments = [
  {date: Date.UTC(2026, 10, 19), title: '三级超声', note: '具体时间和准备要求以医院通知为准。'},
  {date: Date.UTC(2026, 11, 19), title: '糖耐检查', note: '12 月 18 日晚上 8 点后禁食'}
];
const events = [...appointments, {date: appointments[1].date - DAY, title: '禁食', note: '晚上 8 点后禁食，准备次日糖耐检查。'}];
const eventOn = t => events.find(event => event.date === t);
let today = beijingDay(Date.now());
let selected = bounded(today);
let viewStart = monday(selected);
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem('spring-calendar-v1') || '{}') || {};
} catch {}
function persist() {
  try {
    localStorage.setItem('spring-calendar-v1', JSON.stringify(saved));
    $('#save-status').textContent = '已保存在当前浏览器';
  } catch {
    $('#journal').open = true;
    $('#save-status').textContent = '当前浏览器无法保存，请复制留存';
  }
}
function selectDate(t) {
  selected = bounded(t);
  if (selected < viewStart || selected > viewStart + 20 * DAY) viewStart = monday(selected);
  renderSelection();
}
function renderOverview() {
  $('#today-date').textContent = short(today) + ' · 星期' + weekdays[new Date(today).getUTCDay()];
  $('#current').innerHTML = today < start ? '日历尚未开始' : today > due ? '已过预产期' :
    `<b>${week(today)}</b>周 <b>${gest(today) % 7}</b>天<small>共 ${gest(today)} 天</small>`;
  const next = appointments.find(event => event.date >= today) || appointments[appointments.length - 1];
  const days = (next.date - today) / DAY;
  $('#appointment-label').textContent = days > 0 ? `下次产检 · 还有 ${days} 天` : days === 0 ? '今天产检' : '上次预约';
  $('#appointment-month').textContent = month(next.date) + ' 月';
  $('#appointment-day').textContent = dayNumber(next.date);
  $('#appointment-title').textContent = next.title;
  $('#appointment-note').textContent = next.note;
  $('#appointment').onclick = () => {
    selectDate(next.date);
    const day = $('#grid [aria-pressed="true"]');
    day.focus({preventScroll: true});
    day.scrollIntoView({block: 'center'});
  };
}
function renderGrid() {
  const end = viewStart + 20 * DAY;
  $('#month-title').textContent = short(viewStart) + ' — ' + (month(end) === month(viewStart) ? dayNumber(end) + '日' : short(end));
  $('#prev').disabled = viewStart <= monday(start);
  $('#next').disabled = viewStart >= monday(due);
  const grid = $('#grid');
  grid.replaceChildren();
  for (let i = 0; i < 21; i++) {
    const date = viewStart + i * DAY;
    const valid = bounded(date) === date;
    const event = eventOn(date);
    const button = document.createElement('button');
    button.className = 'day';
    button.disabled = !valid;
    button.classList.toggle('past', date < today);
    button.classList.toggle('inweek', valid && week(date) === week(selected));
    button.classList.toggle('selected', date === selected);
    button.classList.toggle('today', date === today);
    button.classList.toggle('has-event', Boolean(event));
    button.setAttribute('aria-pressed', String(date === selected));
    if (date === today) button.setAttribute('aria-current', 'date');
    button.setAttribute('aria-label', [iso(date), valid && `孕${week(date)}周${gest(date) % 7}天`, event?.title, event?.note].filter(Boolean).join(' '));
    const marker = event?.title || (date === due ? '预产期' : date === today ? '今天' : valid && gest(date) % 7 === 0 ? `孕${week(date)}周` : '');
    button.innerHTML = `<span class="num">${dayNumber(date)}</span><small>${marker}</small>`;
    button.onclick = () => { selectDate(date); $('#grid [aria-pressed="true"]').focus({preventScroll: true}); };
    grid.append(button);
  }
}
function renderSelection() {
  renderGrid();
  const w = week(selected);
  $('#week-picker').value = String(w);
  $('#selected-date').textContent = `${short(selected)} · 孕 ${w} 周 + ${gest(selected) % 7} 天`;
  const event = eventOn(selected);
  $('#event-detail').innerHTML = event ? `<p class="event-note"><strong>${event.title}</strong> · ${event.note}</p>` : '';
  $('#tasks').innerHTML = rows[w - 18].map((task, i) => {
    const key = w + '-' + i;
    return `<label class="task"><input type="checkbox" data-key="${key}" ${saved[key] ? 'checked' : ''}><span>${task}</span></label>`;
  }).join('');
  $('#note').value = typeof saved['note' + w] === 'string' ? saved['note' + w] : '';
  $('#journal summary').textContent = saved['note' + w] ? '本周随记 · 已记录' : '本周随记';
  $('#save-status').textContent = '仅保存在当前浏览器';
}
$('#tasks').onchange = e => { saved[e.target.dataset.key] = e.target.checked; persist(); };
$('#note').oninput = e => {
  saved['note' + week(selected)] = e.target.value;
  $('#journal summary').textContent = e.target.value ? '本周随记 · 已记录' : '本周随记';
  persist();
};
for (let w = 18; w <= 40; w++) $('#week-picker').add(new Option('孕 ' + w + ' 周', w));
$('#week-picker').onchange = e => selectDate(base + Number(e.target.value) * 7 * DAY);
function moveView(days) {
  viewStart = Math.min(monday(due), Math.max(monday(start), viewStart + days * DAY));
  selectDate(Math.min(viewStart + 20 * DAY, Math.max(viewStart, selected)));
}
$('#prev').onclick = () => moveView(-7);
$('#next').onclick = () => moveView(7);
$('#today').onclick = () => { viewStart = monday(bounded(today)); selectDate(today); };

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
function tick(now = Date.now()) {
  const day = beijingDay(now);
  if (day !== today) {
    const following = selected === today;
    today = day;
    if (following) { viewStart = monday(bounded(today)); selected = bounded(today); }
    renderOverview();
    renderSelection();
  }
  const seconds = Math.max(0, Math.floor((dueInstant - now) / 1000));
  const clock = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
    .map(n => String(n).padStart(2, '0')).join(':');
  $('#remaining').textContent = now >= dueInstant ? '已到预产期' : `还剩 ${Math.floor(seconds / 86400)} 天 ${clock}`;
}
renderOverview();
renderSelection();
tick();
setInterval(tick, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

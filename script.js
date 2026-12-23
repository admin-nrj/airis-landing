{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EN = document.documentElement.lang === 'en';
const money = n => EN ? '€' + n.toLocaleString('en-US') : n.toLocaleString('ru-RU') + ' €';

// Примеры: [дело, вопрос клиента, что случилось к утру, ответ]
const N = EN ? [
  ['Auto service','Can I come in for diagnostics tomorrow after six?','They have already booked with a garage that replied last night.','We have 18:30 and 19:00. Which suits you better?'],
  ['Vet clinic','Can I bring my dog in for a vaccination tomorrow?','The owner found a clinic that replied the same evening.','Yes, 9:20 and 17:00 are free for vaccinations. Please bring the pet passport. Which time works for you?'],
  ['Dental clinic','How much is a cleaning?','They worked up the courage at night. By morning they decided to put it off.','A cleaning is €70 and takes an hour. Wednesday at 19:00 is free. Shall I book you in?'],
  ['Beauty salon','Can I get in with Marina for colouring this week?','She messaged three salons and went to the one that replied.','Marina is free on Friday at 15:00. Colouring takes about three hours. Does that work?'],
  ['Medical centre','Any chance of seeing a GP tomorrow?','The patient booked where it could be done right away.','Yes, 8:40 and 12:20 are free. Please bring your ID. Which time shall I book?'],
  ['Kids’ centre','Do you take five-year-olds for drawing?','The parents found another class while the child was asleep.','We do. The 5–6 age group meets on Wednesdays at 17:30. Shall I book you in for the next one?'],
  ['Fitness club','I’d like to drop in once and look around. How do I do that?','By morning the urge had passed and they stayed at home.','We have single visits. Tomorrow 8:00 and 20:00 are free. When should we expect you?'],
] : [
  ['Автосервис','Можно завтра на диагностику после шести?','Он уже договорился с сервисом, где ответили ещё вечером.','Есть время в 18:30 и 19:00. Когда вам удобнее?'],
  ['Ветклиника','Можно завтра привезти собаку на прививку?','Хозяин нашёл клинику, где ответили в тот же вечер.','Да, на прививку есть 9:20 и 17:00. Возьмите ветпаспорт. Какое время вам подходит?'],
  ['Стоматология','Почём у вас чистка?','Человек собрался с духом вечером, а к утру решил потерпеть ещё.','Чистка стоит 70 € и занимает час. В среду свободно в 19:00, записать вас?'],
  ['Салон красоты','К Марине на окрашивание на этой неделе попаду?','Клиентка написала трём салонам и пошла в тот, что откликнулся.','У Марины свободна пятница, 15:00. На окрашивание понадобится около трёх часов. Подойдёт?'],
  ['Медцентр','К терапевту завтра реально попасть?','Пациент записался туда, где это удалось сделать сразу.','Да, есть приём в 8:40 и 12:20. Возьмите паспорт. На какое время записать?'],
  ['Детский центр','С пяти лет на рисование берёте?','Родители нашли другой кружок, пока ребёнок спал.','Берём, группа 5–6 лет занимается по средам в 17:30. Записать вас на ближайшую?'],
  ['Фитнес-клуб','Хочу разок прийти, посмотреть. Как это сделать?','К утру порыв прошёл, и человек остался дома.','Есть разовое посещение. Завтра свободно в 8:00 и 20:00. Когда вас ждать?'],
];

// Вкладки
const tabs = $('tabs');
N.forEach((n, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.id = 'tab-' + i; b.textContent = n[0];
  b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'vs');
  b.onclick = () => pick(i);
  tabs.append(b);
});
const pick = i => {
  [...tabs.children].forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
  $('vs').setAttribute('aria-labelledby', 'tab-' + i);
  $('q1').textContent = $('q2').textContent = N[i][1];
  $('why').textContent = N[i][2]; $('ans').textContent = N[i][3];
};
tabs.onkeydown = e => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!d) return;
  e.preventDefault();
  const i = ([...tabs.children].indexOf(document.activeElement) + d + N.length) % N.length;
  pick(i); tabs.children[i].focus();
};
pick(0);

// Первый экран: отвечает бот — загорается витрина
const shops = [...document.querySelectorAll('#night .shop')];
const show = i => {
  shops.forEach(s => s.classList.toggle('on', +s.dataset.i - 1 === i));
  // На телефоне улица подъезжает к витрине, которая сейчас светится
  const lit = shops.find(s => +s.dataset.i - 1 === i), box = lit.querySelector('rect');
  $('night').style.setProperty('--c', (+box.getAttribute('x') + box.getAttribute('width') / 2) / $('night').viewBox.baseVal.width * 100 + '%');
  $('hAva').textContent = N[i][0][0]; $('hName').textContent = N[i][0];
  const log = $('hLog'); log.replaceChildren(); log.classList.add('anim');
  [['out', N[i][1]], ['in', N[i][3]]].forEach(([c, t]) => {
    const p = document.createElement('p'); p.className = 'msg ' + c; p.textContent = t; log.append(p);
  });
};
let step = 0, hold = false, seen = true;
const order = [0, 1, 3, 2];
shops.forEach(s => s.addEventListener('click', () => { hold = true; show(s.dataset.i - 1); }));
$('phone').onmouseenter = () => hold = true;
$('phone').onmouseleave = () => hold = false;
const heroSeen = new IntersectionObserver(e => { seen = e[0].isIntersecting; $('mob').classList.toggle('hide', seen || formSeen); });
let formSeen = false;
const formObs = new IntersectionObserver(e => { formSeen = e[0].isIntersecting; $('mob').classList.toggle('hide', seen || formSeen); });
heroSeen.observe($('top')); formObs.observe($('demo'));
if (!calm) setInterval(() => { if (!hold && seen && !document.hidden) show(order[++step % order.length]); }, 6000);

// Часы в шапке: от 22:15 до 9:00 по мере прокрутки
const tick = () => {
  const k = Math.min(1, Math.max(0, scrollY / (document.documentElement.scrollHeight - innerHeight || 1)));
  const m = Math.round(1335 + k * 645) % 1440;
  $('clock').textContent = String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  document.documentElement.style.setProperty('--day', k);
};
addEventListener('scroll', tick, { passive: true }); tick();

// Калькулятор
const word = n => { if (EN) return n === 1 ? 'visit' : 'visits'; const a = n % 100, b = n % 10; return a > 10 && a < 15 ? 'визитов' : b === 1 ? 'визит' : b > 1 && b < 5 ? 'визита' : 'визитов'; };
const calc = () => {
  const [n, p, c] = ['cn', 'cp', 'cc'].map(id => {
    const e = $(id); e.style.setProperty('--p', (e.value - e.min) / (e.max - e.min) * 100 + '%'); return +e.value;
  });
  const r = Math.round(n * 52 / 12 * p / 100);
  $('on').textContent = n; $('op').textContent = p + '%'; $('oc').textContent = money(c);
  $('rec').textContent = r + ' ' + word(r); $('money').textContent = money(r * c);
};
['cn', 'cp', 'cc'].forEach(id => $(id).oninput = calc); calc();

// Каналы: запись из любого попадает в общее расписание
const slots = [...$('slots').children];
let next = 0;
[...$('net').children].forEach(li => li.querySelector('button').onclick = () => {
  if (next === slots.length) { next = 0; slots.forEach(s => { s.className = ''; s.lastElementChild.textContent = EN ? 'free' : 'свободно'; }); }
  const s = slots[next++];
  s.className = 'busy'; s.lastElementChild.textContent = (EN ? 'booked: ' : 'запись: ') + li.querySelector('h3').textContent;
  [...$('net').children].forEach(x => x.classList.toggle('live', x === li));
});

// Заявка: копирует текст и предлагает вставить его в чат. Для отправки на сервер замените тело обработчика на fetch()
const TELEGRAM = 'airis_official_bot';
$('form').onsubmit = async e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const text = [EN ? 'I want a demo for my service' : 'Хочу пример на своей услуге', (EN ? 'Name: ' : 'Имя: ') + d.get('name'), (EN ? 'Contact: ' : 'Контакт: ') + d.get('contact'),
    d.get('niche') && (EN ? 'Business: ' : 'Дело: ') + d.get('niche'), d.getAll('ch').length && (EN ? 'Channels: ' : 'Каналы: ') + d.getAll('ch').join(', ')].filter(Boolean).join('\n');
  let copied = true;
  try { await navigator.clipboard.writeText(text); } catch { copied = false; }
  const a = document.createElement('a');
  a.href = 'https://t.me/' + TELEGRAM; a.target = '_blank'; a.rel = 'noopener'; a.textContent = (EN ? 'Open' : 'Открыть') + ' @airis_official_bot';
  $('sent').replaceChildren(copied
    ? (EN ? 'One step left: your request is copied, paste it into the chat. ' : 'Остался один шаг: текст заявки скопирован, вставьте его в чат. ')
    : (EN ? 'One step left: send this text in the chat. ' : 'Остался один шаг: отправьте этот текст в чат. '), a);
  if (!copied) { const q = document.createElement('span'); q.className = 'copy'; q.textContent = text; $('sent').append(q); }
};
}

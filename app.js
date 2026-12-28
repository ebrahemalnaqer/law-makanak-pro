{
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const app = $('app'), KEY = 'real-business-cases';
const FIT = { good: ['مناسب', 'Suitable'], dep: ['حسب الظروف', 'It depends'], bad: ['مخاطرة', 'Risky'] };
const STEPS = [['افهم المشكلة', 'Understand the problem'], ['خد قرارك', 'Make your decision'], ['اللي حصل بجد', 'What really happened'], ['كل حل ينفع إمتى؟', 'When does each option work?'], ['لو الظروف اتغيرت', 'If things were different'], ['طبقها على شغلك', 'Apply it to your business']];
pairAll();
const cat = k => tr(CATS[k][0]), lv = k => tr(LEVELS[k].name);

// بيتحفظ على جهاز الشخص. اللي بيوافق بس، إجاباته بتتبعت للشيت (sync.js).
const EMPTY = () => ({ me: {}, intro: 0, ready: false, runs: {}, les: {}, ex: {}, last: '' });
let s = EMPTY();
try { s = Object.assign(s, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
if (s.done) { for (const id in s.done) s.runs[id] ||= { step: 5, pick: s.done[id].pick, note: s.done[id].note, done: true }; delete s.done; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const byId = id => CASES.find(c => c.id === id);
const run = id => s.runs[id] ||= { step: 0 };
const isDone = c => !!s.runs[c.id]?.done;
const icon = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

// ترتيب ثابت لكل سؤال عشان الإجابة الصح مايبقاش مكانها معروف.
function shuffle(list, seed) {
  let h = [...seed].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7); const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// الخطة: اللي تاعب الشخص الأول، وجوه كل مجال الأقرب لحالته الأول.
const level = () => s.level || 'beg';
const missed = k => { const i = PLACEMENT.findIndex(q => q.cat === k), a = s.check?.ans[i]; return !!s.level && !!a && a !== PLACEMENT[i].right; };
// الطريق بترتيب شركة بتكبر: من الفكرة لحد الشركاء. لو الشخص قال إيه تاعبه، بنبدأ بيه.
const ROUTE = {
  idea: ['تعرف الناس عايزة فكرتك ولا لأ، قبل ما تصرف عليها', 'Know whether people want your idea before you spend on it'],
  pricing: ['تحط سعر صح وتعرف مكسبك الحقيقي', 'Set the right price and know your real profit'],
  marketing: ['توصل للناس المناسبة من غير ما تضيع فلوس', 'Reach the right people without burning money'],
  sales: ['تعرف البيع بيقف فين وتصلحه', 'Find where sales get stuck and fix it'],
  money: ['تعرف فلوسك هتكفي لحد إمتى', 'Know how long your money will last'],
  team: ['تختار ناس صح وتسلمهم الشغل', 'Pick the right people and hand work over'],
  partners: ['تتفق وتتفاوض من موقف قوي', 'Make deals and negotiate without getting trapped']
};
const order = () => { const all = Object.keys(ROUTE); return [...new Set([...(s.me.pain || []), ...(s.me.stage === 'idea' ? ['idea'] : []), ...all.filter(missed), ...all])]; };
const fits = c => c.roles.includes(s.me.role) + c.stages.includes(s.me.stage) + c.fields.includes(s.me.field);
const station = k => CASES.filter(c => c.cat === k).sort((a, b) => fits(b) - fits(a));
// الأكواد: l-sales-0 درس، p-sales-0 تحدي بأرقام، x-sales اختبار، والباقي مشاكل حقيقية.
const parts = k => ({
  lessons: COURSE[k].lessons.map((l, i) => `l-${k}-${i}`),
  pro: PRO[k].map((l, i) => `p-${k}-${i}`),
  easy: station(k).filter(c => EASY.has(c.id)).map(c => c.id),
  hard: station(k).filter(c => !EASY.has(c.id)).map(c => c.id),
  exam: [`x-${k}`]
});
// طريق كل مستوى جوه المجال، بالترتيب.
const TRACK = { beg: ['lessons', 'easy', 'exam'], mid: ['lessons', 'easy', 'hard', 'exam'], pro: ['pro', 'hard', 'exam'] };
const PART = { lessons: ['دروس بأمثلة', 'Lessons with examples'], pro: ['تحديات بأرقام', 'Number challenges'], easy: ['مشاكل حقيقية، قرارها واضح', 'Real problems with a clear decision'], hard: ['مشاكل حقيقية أصعب', 'Harder real problems'], exam: ['الاختبار', 'Exam'] };
const path = k => TRACK[level()].flatMap(p => parts(k)[p]);
const plan = () => order().flatMap(path);
const lessonOf = id => { const m = /^([lp])-([a-z]+)-(\d)$/.exec(id); return m && (m[1] === 'p' ? PRO[m[2]] : COURSE[m[2]]?.lessons)?.[m[3]]; };
const examOf = id => /^x-/.test(id) && COURSE[id.slice(2)]?.exam;
// إجابات اتحفظت بكلام قديم قبل ما نعيد كتابته: نحولها للكلام الجديد عشان النتيجة ماتتغيرش (renamed.js).
for (const id in s.les) { const l = lessonOf(id); if (l) s.les[id] = renamed(l, s.les[id]); }
for (const id in s.ex) { const x = examOf(id); if (x && s.ex[id].ans) s.ex[id].ans = s.ex[id].ans.map((a, i) => x[i] ? renamed(x[i], a) : a); }
if (s.check?.ans) s.check.ans = s.check.ans.map((a, i) => PLACEMENT[i] ? renamed(PLACEMENT[i], a) : a);
for (const id in s.runs) { const c = byId(id); if (c) for (const p of ['cause', 'twist']) if (s.runs[id][p]) s.runs[id][p] = renamed(c[p], s.runs[id][p]); }
const PASS = 6;
const examName = k => L(`اختبار ${cat(k)}`, `${cat(k)} exam`);
function item(id) {
  const l = lessonOf(id), k = l ? id.split('-')[1] : examOf(id) ? id.slice(2) : byId(id).cat;
  return { id, k, kind: l ? (id[0] === 'p' ? L('تحدي بأرقام', 'Number challenge') : L('درس', 'Lesson')) : examOf(id) ? L('اختبار', 'Exam') : L('مشكلة حقيقية', 'Real problem'), title: l ? tr(l.t) : examOf(id) ? examName(k) : tr(byId(id).title) };
}
const itemDone = id => lessonOf(id) ? !!s.les[id] : examOf(id) ? s.ex[id]?.best != null : isDone(byId(id));
const started = id => lessonOf(id) ? false : examOf(id) ? s.ex[id]?.ans.length > 0 : s.runs[id]?.step > 0;
function next(after) {
  const l = byId(s.last); if (!after && l && !isDone(l) && s.runs[l.id]?.step) return item(l.id);
  const p = plan(), i = after ? p.indexOf(after) + 1 : 0, id = [...p.slice(i), ...p.slice(0, i)].find(x => !itemDone(x));
  return id && item(id);
}

// البحث: توحيد الحروف وبعدين مقارنة الكلمات.
const norm = t => t.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
const STOP = new Set('i my me the a an and or is are was to of in on for with it its that this we our you your not no dont do does have has how what why want can cant will be but at from by they them their انا في من على علي عن مش ومش عايز عاوز عايزه ازاي ليه ايه اللي ده دي كل مع بس او لو ما هل عندي عندنا بتاعي كده اعمل يعني مشكله مشكلتي الناس ولا فيه جدا بقي اني ان هو هي'.split(' ').map(norm));
const stem = w => { if (/^[a-z]/.test(w)) return w.length > 4 ? w.replace(/(ings?|ed|es|s)$/, '') : w; w = w.replace(/^(وال|بال|لل|ال)/, ''); return w.length > 4 ? w.replace(/(ات|ين|ون|ها|هم|نا|ي|ه)$/, '') : w; };
const words = t => norm(t).split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 1 && !STOP.has(w)).map(stem).filter(w => w.length > 1);
const index = x => CASES.map(c => ({ c, f: [[words(x(c.kw)), 4], [words(x(c.title)), 4], [words(x(CATS[c.cat][0])), 3], [words(x(c.setup)), 1]] }));
const INDEX = { ar: index(x => x), en: index(x => TR.get(x) ?? x) };
const near = (a, b) => a === b || (a.length > 3 && b.length > 3 && (a.startsWith(b) || b.startsWith(a)));
function search(q) {
  const ws = [...new Set(words(q))];
  return INDEX[/[\u0600-\u06FF]/.test(q) ? 'ar' : 'en'].map(({ c, f }) => ({ c, n: ws.reduce((n, w) => n + Math.max(0, ...f.map(([l, p]) => l.some(x => near(w, x)) ? p : 0)), 0) }))
    .filter(r => r.n >= 3).sort((a, b) => b.n - a.n || fits(b.c) - fits(a.c)).slice(0, 5).map(r => r.c);
}

/* ---------- الشاشات ---------- */
const of = (n, m) => L(`${n} من ${m}`, `${n} of ${m}`);
const bar = (n, m) => `<div class="bar" role="img" aria-label="${of(n, m)}"><i style="width:${n / m * 100}%"></i></div>`;
const segs = (n, m) => `<div class="segs" role="img" aria-label="${of(n, m)}">${Array.from({ length: m }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
const backBtn = (act = 'goBack', label = L('رجوع', 'Back')) => `<button class="bk" data-act="${act}">${icon('back')}${label}</button>`;
const backTop = (side = '') => `<div class="top">${backBtn()}<span>${side}</span></div>`;
const go = (id, label) => `<a class="btn main" href="#${id}">${label}</a>`;

// زرار الخطوة الجاية، ومعاه اسمها.
// اسم فيه عربي وإنجليزي يتقري من اليمين.
const firm = c => { const n = tr(c.company); return `<bdi${/[\u0600-\u06FF]/.test(n) ? ' dir="rtl"' : ''}>${n}</bdi>`; };
const goNext = nx => !s.ready ? go('home', L('شوف الموقع كله', 'See the whole site')) : nx ? go(nx.id, `<span><b>${L('الخطوة الجاية', 'Next step')}</b><small>${nx.title}</small></span>`) : go('home', L('ارجع لخطتك', 'Back to your plan'));

/* الرسمة: كل مجال ليه محل، وبابه بيترفع مع كل خطوة، وبيفتح لما الشخص ينجح في اختباره. الكلام للزائر بيقول مجال، مش محل. */
const passed = k => s.ex['x-' + k]?.best >= PASS;
const doneIn = k => path(k).filter(itemDone).length;
const lift = (k, n = doneIn(k)) => passed(k) ? 100 : Math.round(8 + n / path(k).length * 80);
function shop(k, { up = lift(k), from = up, open = passed(k), pin = '' } = {}) {
  return `<span class="shop ${open ? 'open' : ''}" style="--c:${COLOR[k]};--up:${up}%;--from:${from}%" aria-hidden="true">${pin ? `<span class="pin">${pin}</span>` : ''}<span class="sign">${icon(k)}<span>${cat(k)}</span></span><span class="awn"></span><span class="wall"><span class="win"><svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMax slice"><path class="shelf" d="M4 22h28M68 22h28"/><path class="g1" d="M7 9h9v12H7zM84 11h9v10h-9z"/><path class="g2" d="M19 13h10v8H19zM71 7h9v14h-9z"/><circle class="skin" cx="50" cy="27" r="9"/><path class="body" d="M33 60c0-14 7-22 17-22s17 8 17 22z"/><path class="desk" d="M0 56h100v24H0z"/><path class="top2" d="M0 53h100v5H0z"/></svg><span class="shut ${from !== up ? 'rise' : ''}"></span>${open ? `<span class="tag">${L('نجحت', 'Passed')}</span>` : ''}</span></span></span>`;
}
// بعد ما الشخص يخلص خطوة: باب المحل بيترفع قدامه، ويعرف فاضله كام.
let fresh = '';
function gain(id) {
  const k = item(id).k, l = path(k), n = doneIn(k), now = fresh === id; fresh = '';
  if (!l.includes(id)) return '';
  const left = l.filter(x => !itemDone(x) && !examOf(x)).length;
  return `<div class="gain">${shop(k, { from: now && !passed(k) ? lift(k, n - 1) : lift(k) })}<div><b>${passed(k) ? L('نجحت في المجال ده', 'You passed this topic') : L('خلصت خطوة كمان', 'One more step done')}</b><p>${L(`خلصت ${n} من ${l.length} في ${cat(k)}.`, `You finished ${n} of ${l.length} in ${cat(k)}.`)} ${passed(k) ? '' : left ? L(`فاضل ${left} وتوصل للاختبار.`, `${left} to go before the exam.`) : L('فاضل الاختبار بس.', 'Only the exam is left.')}</p></div></div>`;
}

const proCount = Object.values(PRO).reduce((n, l) => n + l.length, 0);
const lessonCount = Object.values(COURSE).reduce((n, c) => n + c.lessons.length, 0);
const levelRows = (tag, on) => LEVEL_KEYS.map(k => tag(k, `<b>${lv(k)}</b><small>${LEVELS[k].steps.map(tr).join(L('، ', '. '))}</small>`, k === on)).join('');
// مشاكل حقيقية يجربها الزائر قبل أي أسئلة. مابتتحفظش في إجاباته.
const TRY = ['photos', 'taste-test', 'no-discounts'];
let tryAt = 0, tried = null;
function tryOut() {
  const c = byId(TRY[tryAt]), o = c.options[tried], more = tryAt < TRY.length - 1;
  return `<section class="try" aria-labelledby="try"><p class="kick">${L('جرب مشكلة قبل ما تبدأ', 'Try a problem before you start')} (${of(tryAt + 1, TRY.length)})</p><p>${tr(c.setup)}</p><h2 id="try" tabindex="-1">${tr(c.ask)}</h2>
  ${!o ? `<div class="stack tight two2">${shuffle(c.options.map((o, i) => i), c.id).map(i => `<button class="pick" data-try="${i}"><span>${tr(c.options[i].t)}</span></button>`).join('')}</div>`
    : `<div class="reveal" id="reveal" tabindex="-1"><p>${tried === c.did ? L('اخترت زيهم. دي', 'You chose the same. This is') : L('هم اختاروا حاجة تانية. دي', 'They chose something else. This is')}</p><strong class="co">${firm(c)}</strong><p>${L('اختاروا', 'They chose')}: <b>${tr(c.options[c.did].t)}</b></p><div class="fig"><strong><bdi${tr(c.big).includes('←') ? ' dir="rtl"' : ''}>${tr(c.big)}</bdi></strong><span>${tr(c.bigL)}</span></div>
      <div class="sol ${o.fit}"><p class="tags"><span>${L('اختيارك', 'Your choice')}</span><em>${L(...FIT[o.fit])}</em></p><p>${tr(o.n)}</p></div>
      ${more ? `<button class="main" data-act="tryNext">${L('مشكلة كمان', 'Another one')}</button><button class="ghost" data-act="start">${L('ابدأ طريقي', 'Start my path')}</button>` : `<p>${L(`فاضل ${CASES.length - TRY.length} مشكلة كمان بنفس الطريقة.`, `There are ${CASES.length - TRY.length} more like these.`)}</p><button class="main" data-act="start">${L('ابدأ طريقي', 'Start my path')}</button>`}</div>`}</section>`;
}
// رسالة جاهزة يبعتها الشخص لحد. اللينك بيفتح نفس المشكلة على طول، ومفيش فيها أي بيانات عنه غير اللي مكتوب.
// لينك جوجل العادي بيقف عند اللي مسجل بأكتر من حساب جوجل، و /a/~/ بتحلها. على أي استضافة تانية بنستخدم عنوان الصفحة نفسها.
const siteUrl = () => G ? SHEET_URL.replace('/macros/', '/a/~/macros/') : location.origin + location.pathname;
const linkTo = id => siteUrl() + '?' + (id ? `case=${id}&` : '') + `lang=${L('ar', 'en')}`;
const tell = (text, id) => `<div class="card tell"><b>${id ? L('حد تعرفه هيختار إيه؟', 'What would someone you know choose?') : L('شارك نتيجتك مع حد', 'Show someone your result')}</b><p id="msg">${text}</p><div class="two"><button data-copy="${linkTo(id)}">${L('انسخ الرسالة باللينك', 'Copy the message and link')}</button><a class="btn" target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(linkTo(id))}">${L('شارك على لينكد إن', 'Share on LinkedIn')}</a></div><p id="copied" class="ok" role="status"></p></div>`;
const list7 = (ks, row) => `<ol class="road">${ks.map((k, i) => `<li style="--c:${COLOR[k]}"><i class="num">${i + 1}</i>${row(k, i)}</li>`).join('')}<li class="end"><i class="num">${icon('tick')}</i>${s.ready ? '<a href="#report">' : '<div>'}<b>${L('آخر الطريق: تقريرك', 'End of the road: your report')}</b><small>${L('مستواك، ونقط قوتك، واللي محتاج تقويه', 'Your level, your strengths and what to work on')}</small>${s.ready ? '</a>' : '</div>'}</li></ol>`;
// أول صفحة، وهي نفسها صفحة "الشرح" للي بدأ.
function welcome() {
  const cta = s.ready ? go('home', L('كمل طريقك', 'Continue your path')) : `<button class="main" data-act="start">${L('ابدأ من أول خطوة', 'Start from step one')}</button>`;
  const does = [
    [L('اتعلم', 'Learn'), L('درس قصير بمثال، حوالي دقيقتين.', 'A short lesson with an example, about two minutes.')],
    [L('حل', 'Solve'), L('مشكلة حصلت لشركة بجد. تختار حل، وبعدها تعرف الشركة مين وعملت إيه وحصل إيه.', 'A problem a real company had. You choose, then find out who it was, what they did and what happened.')],
    [L('اختبر نفسك', 'Test yourself'), L('8 أسئلة في آخر كل مجال. لو مانجحتش، تقدر تعيده.', '8 questions at the end of each topic. You can retake it.')],
    [L('شوف تقريرك', 'See your report'), L('هتعرف إنت قوي في إيه ومحتاج تتعلم إيه أكتر. وتقدر تحفظ التقرير.', 'What you are good at and what to work on. You can save it.')]
  ];
  return `${s.ready ? backTop() : ''}<section class="scene hero"><div class="say"><h1 tabindex="-1">${L('اتعلم تحل مشاكل البيزنس', 'Learn to solve business problems')}</h1><p>${L('تدريب عملي مجاني. بتحط نفسك مكان شركات حقيقية، وتاخد القرار بنفسك، وبعدها تعرف اللي حصل بجد.', 'Free, hands-on practice. You step into the place of real companies, make the decision, then find out what really happened.')}</p><div class="two">${cta}<a class="btn" href="#ask">${L('عندي مشكلة دلوقتي', 'I have a problem now')}</a></div><p class="facts">${L('مجاني كله، ومن غير تسجيل. 5 دقايق في اليوم تكفي.', 'All free, no sign-up. 5 minutes a day is enough.')}</p></div></section>
  <section class="three about"><div><h2>${L('الهدف إيه؟', 'What is the goal?')}</h2><p>${L('إنك تتعلم حل المشاكل (Problem Solving). لما تقابلك مشكلة في شغلك، تعرف تفهم سببها وتختار حل مناسب.', 'To make problem solving a skill you own, so when your business has a problem you can find its cause and choose a sensible solution.')}</p></div>
  <div><h2>${L('ده لمين؟', 'Who is it for?')}</h2><p>${L('لأي حد عنده فكرة مشروع، أو بيشتغل في تطوير الأعمال (Business Development)، أو عنده شركة وبيديرها. مش محتاج خبرة قبل كده.', 'Entrepreneurs with an idea, business developers and business owners. No experience needed.')}</p></div>
  <div><h2>${L('هتستفيد إيه؟', 'What do you get?')}</h2><p>${L('هتتعلم من تجارب شركات تانية قبل ما تقع في نفس الغلطات. وبعد كل مشكلة هيبقى عندك فكرة تجربها في شغلك.', "You learn from others' mistakes and wins before paying for them yourself, and leave each problem with an idea to try.")}</p></div></section>
  <section class="part"><h2 class="cap">${L('هتعمل إيه؟', 'What will you do?')}</h2><p class="mute">${L('نفس الـ3 خطوات في كل مجال، وفي الآخر تقرير.', 'The same three steps in every topic, then a report.')}</p><ol class="does">${does.map(([t, d], i) => `<li><i class="num">${i + 1}</i><b>${t}</b><span>${d}</span></li>`).join('')}</ol></section>
  <section class="part"><h2 class="cap">${L('هتبدأ منين وتوصل لفين؟', 'Where do you start and end?')}</h2><p class="mute">${L('7 مجالات بالترتيب، من الفكرة لحد الشركاء. الموقع بيوضح لك الخطوة الجاية كل مرة، ولو عايز مجال معين افتحه على طول.', '7 topics in order, from the idea to partners. The site always shows your next step, and you can open any topic directly.')}</p>
  ${list7(Object.keys(ROUTE), k => `<a href="#topic-${k}"><b>${cat(k)}</b><small>${L(...ROUTE[k])}</small></a>`)}
  <p class="mute">${L(`كل اللي هنا: ${lessonCount} درس، و${CASES.length} مشكلة حقيقية، و${proCount} تحدي بأرقام، و7 اختبارات. كل اللي تعمله بيتحفظ على جهازك، فتقدر تقفل وترجع تكمل.`, `Everything here: ${lessonCount} lessons, ${CASES.length} real problems, ${proCount} number challenges and 7 exams. Your progress is kept on your device, so you can leave and come back.`)}</p></section>
  ${s.ready ? '' : tryOut()}
  <section class="part last"><h2 class="cap">${s.ready ? L('جاهز تكمل؟', 'Ready to continue?') : L('جاهز؟', 'Ready?')}</h2>${cta}</section>`;
}

// تحديد المستوى: 7 مواقف، سؤال لكل مجال. النتيجة تقدير، والشخص يقدر يغيرها.
const DUNNO = 'مش عارف'; TR.set(DUNNO, 'I don\'t know');
// بعد 3 مواقف الشخص يقدر يقف، والمستوى يتقدر من اللي جاوبه.
const CK_MIN = 3;
function estimate() {
  const seen = PLACEMENT.map((q, i) => [q, s.check.ans[i]]).filter(([, a]) => a), sum = l => l.reduce((n, [q]) => n + q.w, 0);
  const l = levelFor(sum(seen.filter(([q, a]) => a === q.right)) / sum(seen) * sum(PLACEMENT.map(q => [q])));
  return l === 'pro' && seen.length < PLACEMENT.length ? 'mid' : l;
}
function check() {
  const c = s.check ||= { i: 0, ans: [] }, q = PLACEMENT[c.i], a = c.ans[c.i];
  return `<div class="top">${backBtn('ckBack')}<span>${L('تحديد المستوى', 'Level check')}: ${of(c.i + 1, PLACEMENT.length)}</span></div>${segs(c.i + 1, PLACEMENT.length)}
  <section class="stack">${c.i ? '' : `<p class="mute">${L('مواقف قصيرة عشان نعرف تبدأ منين. لو مش متأكد، اختار "مش عارف" أحسن من التخمين.', 'Short situations to find where you should start. If you\'re not sure, "I don\'t know" is better than a guess.')}</p>`}<h1 tabindex="-1" id="qh">${tr(q.q)}</h1>
  <div class="stack tight" role="group" aria-labelledby="qh">${[...shuffle([q.right, ...q.wrong], 'ck' + q.cat), DUNNO].map(t => `<button class="pick" data-ck="${esc(t)}" aria-pressed="${a === t}"><span>${tr(t)}</span></button>`).join('')}</div>
  ${a ? `<button class="main" data-act="ckNext">${c.i === PLACEMENT.length - 1 ? L('اعرف مستواك', 'See your level') : L('كمل', 'Continue')}</button>` : ''}<button class="ghost again" data-act="ckSkip">${c.i < CK_MIN ? L('مش دلوقتي', 'Not now') : L('كفاية كده، وريني خطتي', "That's enough, show me my plan")}</button></section>`;
}

// إجابات الشخص في مجال: [صح، الكل]، ومعاها سؤال تحديد المستوى.
function score(k) {
  let r = 0, t = 0; const add = (a, right) => { if (a) { t++; r += a === right; } };
  if (s.level) PLACEMENT.forEach((q, i) => { if (q.cat === k) add(s.check?.ans[i], q.right); });
  ['l', 'p'].forEach(p => (p === 'l' ? COURSE[k].lessons : PRO[k]).forEach((l, i) => add(s.les[`${p}-${k}-${i}`], l.right)));
  (s.ex['x-' + k]?.ans || []).forEach((a, i) => add(a, COURSE[k].exam[i].right));
  station(k).forEach(c => ['cause', 'twist'].forEach(p => add(s.runs[c.id]?.[p], c[p].right)));
  return [r, t];
}
// أقوى مجال وأضعف مجال من إجاباته لحد دلوقتي. الصعب بيرجح القوة، والسهل بيرجح الضعف.
function edges() {
  const w = k => PLACEMENT.find(q => q.cat === k).w;
  const l = Object.keys(CATS).map(k => { const [r, t] = score(k); return { k, v: t ? r / t : -1, t }; }).filter(x => x.t);
  const top = l.filter(x => x.v > .5).sort((a, b) => b.v - a.v || b.t - a.t || w(b.k) - w(a.k))[0];
  const low = l.filter(x => x.v < 1 && x.k !== top?.k).sort((a, b) => a.v - b.v || b.t - a.t || w(a.k) - w(b.k))[0];
  return [top?.k, low?.k];
}
const edgeCards = () => { const [a, b] = edges(); return `<div class="two edge"><div class="card"><span class="mute">${L('نقطة قوتك', 'Your strength')}</span><b>${a ? cat(a) : L('لسه مش واضحة', 'Not clear yet')}</b></div><div class="card"><span class="mute">${L('محتاج تقوي', 'To strengthen')}</span><b>${b ? `<a href="#topic-${b}">${cat(b)}</a>` : L('مفيش حاجة واضحة لسه', 'Nothing clear yet')}</b></div></div>`; };
const steps = () => `<ol class="lvl" aria-label="${L('مستواك', 'Your level')}">${LEVEL_KEYS.map(k => `<li${k === level() ? ' aria-current="step"' : ''}>${lv(k)}</li>`).join('')}</ol>`;

function levelPage() {
  const seen = PLACEMENT.filter((q, i) => s.check?.ans[i]), miss = seen.filter(q => s.check.ans[PLACEMENT.indexOf(q)] !== q.right);
  return `${backTop()}<section class="stack"><div><p class="mute">${L('مستواك دلوقتي', 'Your level now')}</p><h1 tabindex="-1">${lv(level())}</h1><p>${tr(LEVELS[level()].who)}.</p></div>${steps()}<p>${mix()}</p>${answered() ? edgeCards() : ''}
  <div><h2>${L('طريقك في كل مجال', 'Your path in each topic')}</h2><ol class="how">${LEVELS[level()].steps.map(t => `<li>${tr(t)}</li>`).join('')}</ol></div>
  ${go('home', L('ابدأ طريقك', 'Start your path'))}
  ${miss.length ? `<details class="recap"><summary>${L(`راجع إجابات تحديد المستوى (${seen.length - miss.length} صح من ${seen.length})`, `Review the level check (${seen.length - miss.length} of ${seen.length} correct)`)}</summary><div class="stack tight">${miss.map(q => `<div class="card"><b>${tr(q.q)}</b><p class="ok">${tr(q.right)}</p><p>${tr(q.why)}</p></div>`).join('')}</div></details>` : ''}
  <h2 id="lvh">${L('حاسس إن مستواك غير كده؟', 'Feel your level is different?')}</h2><p class="mute">${L(`${seen.length ? `ده تقدير سريع من ${seen.length} مواقف. ` : ''}اختار بنفسك، واللي خلصته مش هيضيع.`, `${seen.length ? `This is a quick estimate from ${seen.length} situations. ` : ''}Choose for yourself, and you keep what you finished.`)}</p>
  <div class="stack tight" role="group" aria-labelledby="lvh">${levelRows((k, t, on) => `<button class="pick" data-lvl="${k}" aria-pressed="${on}"><span>${t}</span></button>`, level())}</div>
  <button data-act="ckAgain">${s.check ? L('عيد تحديد المستوى', 'Repeat the level check') : L(`حدد مستواك بـ${PLACEMENT.length} مواقف قصيرة`, `Find your level with ${PLACEMENT.length} short situations`)}</button></section>`;
}

// شروط الطلوع للمستوى اللي بعده.
function climb() {
  const up = LEVEL_KEYS[LEVEL_KEYS.indexOf(level()) + 1]; if (!up) return null;
  const ex = Object.values(s.ex).filter(x => x.best >= PASS).length, hard = CASES.filter(c => !EASY.has(c.id) && isDone(c)).length;
  const need = [[Math.min(ex, UP_EXAMS), UP_EXAMS, L('اختبارات نجحت فيها', 'Exams passed')], ...(up === 'pro' ? [[Math.min(hard, UP_HARD), UP_HARD, L('مشاكل صعبة خلصتها', 'Hard problems finished')]] : [])];
  return { up, need, ok: need.every(([a, b]) => a >= b) };
}

// السؤال اللي ليه اختيار واحد بينقل لوحده. الموافقة على الحفظ لأ، عشان الشخص يراجعها.
const ASKS = SHEET_URL ? INTRO.filter(q => q.key !== 'name') : INTRO;
const isAuto = st => !!st.opts && !st.max && st.key !== 'share';
function intro() {
  s.intro = Math.min(s.intro, ASKS.length - 1);
  const st = ASKS[s.intro], v = s.me[st.key];
  const on = k => st.max ? (v || []).includes(k) : v === k;
  const ok = st.key === 'name' || (st.max ? v?.length : v);
  return `<div class="top">${backBtn('introBack')}<span>${L('سؤال', 'Question')} ${of(s.intro + 1, ASKS.length)}</span></div>${segs(s.intro + 1, ASKS.length)}
  <section class="stack"><h1 tabindex="-1" id="qh">${tr(st.q)}</h1>${st.hint ? `<p class="mute">${tr(st.hint)}</p>` : ''}
  ${st.opts ? `<div class="stack tight opts" role="group" aria-labelledby="qh">${Object.entries(st.opts).map(([k, [t, d]]) => `<button class="pick" data-intro="${k}" aria-pressed="${on(k)}">${st.key === 'pain' ? icon(k) : ''}<span><b>${tr(t)}</b>${d ? `<small>${tr(d)}</small>` : ''}</span></button>`).join('')}</div>`
    : `<input id="name" aria-labelledby="qh" maxlength="30" autocomplete="given-name" value="${esc(v || '')}">`}
  ${st.key === 'share' ? `<div><label for="name">${L('اسمك (اختياري)', 'Your name (optional)')}</label><input id="name" maxlength="30" autocomplete="given-name" value="${esc(s.me.name || '')}"></div>` : ''}
  ${!v && isAuto(st) ? '' : `<button class="main" data-act="introNext" ${ok ? '' : 'disabled'}>${s.intro === ASKS.length - 1 && s.level ? L('احفظ', 'Save') : L('كمل', 'Continue')}</button>`}</section>`;
}

// طريق كل مستوى فيه جزء من المشاكل. الباقي موجود جوه كل مجال، والرقمين مكتوبين عشان مايتلخبطوش.
function mix() {
  const n = p => Object.keys(CATS).reduce((t, k) => t + (TRACK[level()].includes(p) ? parts(k)[p].length : 0), 0);
  const real = n('easy') + n('hard'), rest = CASES.length - real, l = [[n('lessons'), 'درس', 'lessons'], [n('pro'), 'تحدي بأرقام', 'number challenges'], [real, 'مشكلة حقيقية', 'real problems'], [n('exam'), 'اختبارات', 'exams']].filter(x => x[0]);
  return L(`طريقك ${plan().length} خطوة: ${l.map(x => `${x[0]} ${x[1]}`).join('، و')}.${rest ? ` وباقي الـ${CASES.length} مشكلة (${rest}) جوه كل مجال، تفتحهم وقت ما تحب.` : ''}`, `Your path has ${plan().length} steps: ${l.map(x => `${x[0]} ${x[2]}`).join(', ')}.${rest ? ` The other ${rest} of the ${CASES.length} problems are inside each topic, open any time.` : ''}`);
}

// الخطوات جوه المجال: اتعلم، حل، اختبر نفسك.
const phases = k => {
  const all = parts(k), t = TRACK[level()], of1 = ps => ps.filter(p => t.includes(p)).flatMap(p => all[p]);
  return [[t.includes('pro') ? L('احسب', 'Calculate') : L('اتعلم', 'Learn'), of1(['lessons', 'pro'])], [L('حل', 'Solve'), of1(['easy', 'hard'])], [L('اختبر نفسك', 'Test yourself'), of1(['exam'])]];
};
const answered = () => Object.keys(s.les).length + CASES.filter(isDone).length + (s.check?.ans.length || 0) > 2;
function home() {
  const n = next(), on = n && started(n.id), c = climb(), all = order(), any = plan().some(itemDone), at = n ? all.indexOf(n.k) : -1;
  const l = n ? path(n.k) : [], ph = n ? phases(n.k) : [], now = ph.findIndex(([, ids]) => ids.includes(n?.id)), after = n && l.slice(l.indexOf(n.id) + 1).find(x => !itemDone(x));
  const state = k => passed(k) ? L('خلصته', 'Done') : k === n?.k ? L('إنت هنا', 'You are here') : doneIn(k) ? L('بدأته', 'Started') : '';
  return `<section class="scene"><div class="say">${n ? `<h1 tabindex="-1">${any ? s.me.name ? L(`${esc(s.me.name)}، كمل من هنا`, `${esc(s.me.name)}, continue here`) : L('كمل من هنا', 'Continue here') : L('ابدأ من هنا', 'Start here')}</h1>
  <div class="card go"><span>${L(`المجال ${at + 1} من ${all.length}`, `Topic ${at + 1} of ${all.length}`)}: <b>${cat(n.k)}</b></span>
  ${now >= 0 ? `<ol class="phase">${ph.map(([t, ids], i) => `<li class="${ids.every(itemDone) ? 'did' : ''}" ${i === now ? 'aria-current="step"' : ''}><b>${i + 1}. ${t}</b><small>${of(ids.filter(itemDone).length, ids.length)}</small></li>`).join('')}</ol>` : ''}
  <span>${on ? L('كنت واقف في', 'You stopped at') : L('الخطوة الجاية', 'Next step')}: ${n.kind}</span><h2>${n.title}</h2>${go(n.id, on || any ? L('كمل', 'Continue') : L('ابدأ', 'Start'))}${after ? `<span class="then">${L('وبعدها', 'Then')}: ${item(after).kind}، ${item(after).title}</span>`.replace('،', L('،', ',')) : ''}</div>`
    : `<h1 tabindex="-1">${L('خلصت الطريق كله', 'You finished the whole path')}</h1><p>${L(`خلصت طريق ${lv(level())} كله. تقدر ترجع لأي مجال وتعيد اختباره.`, `You finished the whole ${lv(level())} path. You can go back to any topic and retake its exam.`)}</p>${go('report', L('شوف تقريرك', 'See your report'))}`}</div></section>
  ${!s.me.role && !s.noask && any ? `<section class="card ask1"><b>${L('عايز المشاكل تبقى أقرب لشغلك؟', 'Want problems closer to your business?')}</b><p>${L(`${ASKS.length} أسئلة سريعة، ومش إجباري.`, `${ASKS.length} quick questions, optional.`)}</p><div class="two"><button data-act="edit">${L('جاوب دلوقتي', 'Answer now')}</button><button data-act="noask">${L('مش دلوقتي', 'Not now')}</button></div></section>` : ''}
  <section class="part"><h2 class="cap">${L('خريطة طريقك', 'Your road map')}</h2>${list7(all, k => `<a href="#topic-${k}" class="${passed(k) ? 'did' : ''}${k === n?.k ? ' here' : ''}"><b>${cat(k)}</b><small>${L(...ROUTE[k])}</small>${doneIn(k) ? bar(doneIn(k), path(k).length) : ''}${state(k) ? `<em>${state(k)}</em>` : ''}</a>`)}</section>
  <section class="under"><div class="card"><b>${L('مستواك', 'Your level')}</b>${steps()}<a class="ghost" href="#level">${L('غير مستواك', 'Change your level')}</a><a class="ghost" href="#report">${L('شوف تقريرك', 'See your report')}</a></div>
  ${answered() ? edgeCards() : ''}
  ${c && any ? `<div class="card"><b>${c.ok ? L(`بقيت جاهز لمستوى ${lv(c.up)}`, `You're ready for ${lv(c.up)}`) : L(`عشان توصل لمستوى ${lv(c.up)}`, `To reach ${lv(c.up)}`)}</b>${c.need.map(([a, b, t]) => `<div><p>${t}: ${of(a, b)}</p>${bar(a, b)}</div>`).join('')}${c.ok ? `<button class="main" data-lvl="${c.up}">${L(`اطلع لمستوى ${lv(c.up)}`, `Move up to ${lv(c.up)}`)}</button>` : ''}</div>` : ''}</section>`;
}

const exLabel = id => s.ex[id]?.best != null ? of(s.ex[id].best, examOf(id).length) : started(id) ? L('بدأته', 'Started') : L('جديد', 'New');
function topic(k) {
  const all = parts(k), mine = TRACK[level()], rest = Object.keys(PART).filter(p => !mine.includes(p));
  const state = id => examOf(id) ? exLabel(id) : itemDone(id) ? L('تم', 'Done') : started(id) ? L('بدأته', 'Started') : L('جديد', 'New');
  const now = next()?.k === k ? next().id : path(k).find(x => !itemDone(x));
  const good = id => itemDone(id) && (s.ex[id]?.best ?? PASS) >= PASS;
  const list = p => `<ul class="way">${all[p].map(id => `<li class="${good(id) ? 'did' : ''}${id === now ? ' now' : ''}"><a href="#${id}"><i class="dot">${good(id) ? icon('tick') : ''}</i><span><b>${item(id).title}</b></span><em>${id === now ? (started(id) ? L('كمل', 'Continue') : L('ابدأ', 'Start')) : state(id)}</em></a></li>`).join('')}</ul>`;
  const sec = (p, n) => `<section><h2>${n ? `${n}. ` : ''}${L(...PART[p])}</h2>${list(p)}</section>`, left = path(k).filter(x => !itemDone(x) && !examOf(x)).length;
  return `${backTop(s.ready ? L(`طريق ${lv(level())}`, `${lv(level())} path`) : '')}
  <div class="visit"><div class="front">${shop(k)}<div><h1 tabindex="-1">${cat(k)}</h1><p>${passed(k) ? L('نجحت في الاختبار.', 'You passed the exam.') : left ? L(`فاضل ${left} خطوة وبعدها الاختبار.`, `${left} steps left, then the exam.`) : L('فاضل الاختبار بس.', 'Only the exam is left.')}</p></div></div>
  <div class="stack">${mine.map((p, i) => sec(p, i + 1)).join('')}
  <details class="recap extra"><summary>${L(`برة طريقك، لو حابب: ${rest.map(p => `${all[p].length} ${PART[p][0]}`).join('، و')}`, `Outside your path, if you like: ${rest.map(p => `${all[p].length} ${PART[p][1].toLowerCase()}`).join(', ')}`)}</summary><div class="stack">${rest.map(p => sec(p)).join('')}</div></details></div></div>`;
}
function lesson(id) {
  const l = lessonOf(id), pro = id[0] === 'p', k = id.split('-')[1], i = +id.slice(-1), a = s.les[id], nx = a && next(id), n = (pro ? PRO[k] : COURSE[k].lessons).length;
  return `<div class="top"><a class="ghost" href="#topic-${k}">${L('خروج', 'Exit')}</a><span>${pro ? L('تحدي', 'Challenge') : L('درس', 'Lesson')} ${of(i + 1, n)}${L('، ', ', ')}${cat(k)}</span></div>${segs(i + 1, n)}
  <div class="split"><section class="stack"><h1 tabindex="-1">${tr(l.t)}</h1><p class="story">${tr(l.b)}</p><div class="card ex"><b>${pro ? L('الأرقام (للتدريب)', 'The numbers (for practice)') : L('مثال للتوضيح', 'Made-up example')}</b><p>${tr(l.ex)}</p></div></section>
  <section class="stack">${quiz(l, id, a, 'les')}${a ? `${gain(id)}<div class="card"><b>${L('طبقها على شغلك', 'Apply it to your business')}</b><p>${tr(l.todo)}</p></div>` : ''}</section></div>
  <div class="foot">${backBtn()}${a ? goNext(nx) : `<button class="main" data-act="next" disabled>${L('كمل', 'Continue')}</button>`}</div>`;
}
function exam(id) {
  const qs = examOf(id), k = id.slice(2), r = s.ex[id] ||= { i: 0, ans: [] }, name = examName(k);
  const top = x => `<div class="top"><a class="ghost" href="#topic-${k}">${L('خروج', 'Exit')}</a><span>${x}</span></div>`;
  if (r.i < qs.length) return `${top(`${L('سؤال', 'Question')} ${of(r.i + 1, qs.length)}`)}${segs(r.i + 1, qs.length)}<section class="stack one"><h1 tabindex="-1" class="small">${name}</h1>${r.i ? '' : `<p class="mute">${L('الاختبار من غير تلميح. لو مانجحتش، تقدر تعيده.', 'No hints in the exam. You can retake it any time.')}</p>`}${quiz(qs[r.i], id + r.i, r.ans[r.i], 'exam')}</section>
    <div class="foot">${backBtn(r.i ? 'exBack' : 'goBack')}<button class="main" data-act="exNext" ${r.ans[r.i] ? '' : 'disabled'}>${r.i === qs.length - 1 ? L('شوف نتيجتك', 'See your result') : L('كمل', 'Continue')}</button></div>`;
  const n = qs.filter((q, i) => r.ans[i] === q.right).length, nx = next(id), miss = qs.filter((q, i) => r.ans[i] !== q.right);
  return `${top(name)}<section class="stack one"><h1 tabindex="-1">${n >= PASS ? L(`نجحت في ${cat(k)}`, `You passed ${cat(k)}`) : L('محتاج مراجعة صغيرة', 'A little review needed')}</h1><div class="prize">${shop(k, { from: fresh === id && passed(k) ? 80 : lift(k) })}</div><div class="fig"><strong>${of(n, qs.length)}</strong><span>${L('النجاح من', 'Pass mark:')} ${PASS}</span></div>
    ${miss.length ? `<h2>${L('راجع الأسئلة دي', 'Review these')}</h2>${miss.map(q => `<div class="card"><b>${tr(q.q)}</b><p class="ok">${tr(q.right)}</p><p>${tr(q.why)}</p></div>`).join('')}` : `<p>${L('كل الإجابات صح.', 'All answers are correct.')}</p>`}
    ${n >= PASS ? tell(L(`نجحت في ${name}: ${of(n, qs.length)}. جرب إنت كمان.`, `I passed the ${name}: ${of(n, qs.length)}. Try it yourself.`)) : ''}
    <a class="btn" href="#report">${L('شوف تقريرك لحد دلوقتي', 'See your report so far')}</a><button data-act="exAgain">${L('عيد الاختبار', 'Retake the exam')}</button></section><div class="foot">${goNext(nx)}</div>`;
}

const EX = [['المبيعات نزلت', 'Sales dropped'], ['الفلوس هتخلص', 'Money is running out'], ['عايز أرفع السعر', 'I want to raise my price'], ['الموظفين بيمشوا', 'Employees keep leaving'], ['المورد اتأخر', 'My supplier is late'], ['العملاء مابيرجعوش', 'Customers don\'t return']];
// اللي لسه ماعملش خطة بيرجع للصفحة الأولى، لأن القايمة مش ظاهرة له.
function ask() {
  return `${backTop()}<section class="stack"><div><h1 tabindex="-1">${L('عندك مشكلة دلوقتي؟', 'Got a problem right now?')}</h1><p class="mute">${L('اكتبها في كام كلمة، وهنعرض لك أقرب حالات حصلت لشركات.', "Write it in a few words and we'll find the closest real company cases.")}</p></div>
  <input id="q" type="search" aria-label="${L('مشكلتك', 'Your problem')}" autocomplete="off" placeholder="${L('مثلاً: المبيعات نزلت', 'For example: sales dropped')}" value="${esc(s.q || '')}">
  <div id="hits" aria-live="polite">${hits()}</div>${SHEET_URL ? `<p class="mute">${L('مشكلتك مش موجودة؟', 'Your problem isn\'t here?')} <a href="#suggest">${L('اقترحها علينا', 'Suggest it to us')}</a></p>` : ''}</section>`;
}
function hits() {
  const q = (s.q || '').trim();
  if (!q) return `<p class="mute">${L('أو جرب واحدة من دول', 'Or try one of these')}</p><div class="chips">${EX.map(e => L(...e)).map(x => `<button data-q="${x}">${x}</button>`).join('')}</div>`;
  const r = search(q);
  return r.length ? `<div class="stack">${r.map(c => `<div class="card"><span class="mute">${cat(c.cat)}</span><h2>${tr(c.title)}</h2><p>${tr(c.lesson)}</p><div class="two">${go(c.id, L('حلها بنفسك', 'Solve it yourself'))}<button data-peek="${c.id}">${L('شوف الحلول على طول', 'See the options now')}</button></div></div>`).join('')}</div>`
    : `<p>${L('مالقيناش حالة قريبة. البحث بيدور على كلمات، فجرب كلمة أبسط زي "السعر" أو "المورد" أو "الموظفين".', 'No close case found. The search looks for words, so try a simpler one like "price", "supplier" or "employees".')}</p>`;
}

/* ---------- التقرير ---------- */
// ملخص تدريب من إجابات الشخص. بيتفتح في أي وقت، وبيكمل لما طريق مستواه يخلص.
function reportData() {
  const p = plan(), all = Object.keys(CATS), [up, low] = edges(), runs = CASES.filter(isDone).filter(c => s.runs[c.id].pick != null);
  const topics = order().map(k => {
    const [r, t] = score(k), x = s.ex['x-' + k]?.best;
    const note = !t ? L('لسه مابدأتش', 'Not started') : t < 4 ? L('محتاج إجابات أكتر', 'Needs more answers') : r / t >= .8 ? L('قوي', 'Strong') : r / t >= .5 ? L('كويس، وفيه مساحة تتحسن', 'Good, with room to improve') : L('محتاج مراجعة', 'Needs review');
    return { k, r, t, note, exam: x == null ? L('الاختبار لسه', 'Exam not taken') : L(`الاختبار ${x} من ${COURSE[k].exam.length}`, `Exam ${x} of ${COURSE[k].exam.length}`) };
  });
  // اللي جاي: المجال الأضعف، وبعده الخطوة اللي عليها الدور، وبعدها شرط المستوى الجاي.
  const todo = [], n = next(), c = climb(), first = low && path(low).find(x => !itemDone(x));
  if (low) todo.push(first ? [first, L(`قوي ${cat(low)}: ${item(first).title}`, `Strengthen ${cat(low)}: ${item(first).title}`)] : [`topic-${low}`, L(`راجع ${cat(low)} وعيد اختباره`, `Review ${cat(low)} and retake its exam`)]);
  if (n && n.id !== first) todo.push([n.id, L(`كمل خطتك: ${n.title}`, `Continue your plan: ${n.title}`)]);
  if (c) todo.push(['level', c.ok ? L(`اطلع لمستوى ${lv(c.up)}، بقيت جاهز`, `Move up to ${lv(c.up)}, you're ready`) : L(`عشان توصل لمستوى ${lv(c.up)}: ${c.need.map(([a, b, t]) => `${t} ${a} من ${b}`).join('، ')}`, `To reach ${lv(c.up)}: ${c.need.map(([a, b, t]) => `${t} ${a} of ${b}`).join(', ')}`)]);
  if (!todo.length) todo.push(['me', L('اختار فكرة من اللي كتبتها وطبقها في شغلك الأسبوع ده', 'Pick one idea you wrote and apply it to your business this week')]);
  const count = (o, n) => Object.keys(o).filter(x => x[0] === n).length, fit = f => runs.filter(c => c.options[s.runs[c.id].pick].fit === f).length;
  return {
    name: s.me.name || '', date: new Date().toLocaleDateString(L('ar-EG-u-nu-latn', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric' }), level: lv(level()), done: p.filter(itemDone).length, total: p.length, up, low, topics, todo,
    stats: [[count(s.les, 'l'), L('درس', 'Lessons')], ...(count(s.les, 'p') ? [[count(s.les, 'p'), L('تحدي بأرقام', 'Number challenges')]] : []), [CASES.filter(isDone).length, L('مشكلة حقيقية', 'Real problems')], [`${all.filter(passed).length}/${all.length}`, L('اختبارات نجحت فيها', 'Exams passed')]],
    fits: runs.length && [['good', L('حل مناسب', 'Suitable')], ['dep', L('حسب الظروف', 'Depends')], ['bad', L('حل فيه مخاطرة', 'Risky')]].map(([f, t]) => [f, fit(f), t])
  };
}
const REPORT_NOTE = () => L('ده ملخص تدريب من إجاباتك على الموقع، مش شهادة معتمدة.', 'This is a training summary based on your answers here, not an accredited certificate.');
const state = d => d.done === d.total ? L(`التقرير كامل: خلصت طريق مستوى ${d.level}`, `Complete: you finished the ${d.level} path`) : L(`خلصت ${d.done} من ${d.total} خطوة في طريقك، والتقرير بيكمل معاك`, `${d.done} of ${d.total} steps of your path done, and the report grows with you`);
function report() {
  const d = reportData(), any = d.topics.some(x => x.t);
  return `${backTop()}<section class="stack report"><div class="rephead"><p>${L('لو مكانك: مشاكل بيزنس حقيقية', 'Your Call: real business problems')}</p><h1 tabindex="-1">${L('تقريرك في حل المشاكل', 'Your problem solving report')}</h1><p>${d.name ? `<b>${esc(d.name)}</b><br>` : ''}${d.date}</p></div>
  <div class="fig"><span>${L('مستواك', 'Your level')}</span><strong>${d.level}</strong><span>${state(d)}</span></div>
  ${answered() ? edgeCards() : ''}
  <div><h2>${L('خلصت إيه؟', 'What you finished')}</h2><ul class="nums">${d.stats.map(([n, t]) => `<li><b><bdi>${n}</bdi></b><span>${t}</span></li>`).join('')}</ul></div>
  ${d.fits ? `<div><h2>${L('قراراتك في المشاكل', 'Your decisions')}</h2><ul class="nums">${d.fits.map(([f, n, t]) => `<li class="${f}"><b>${n}</b><span>${t}</span></li>`).join('')}</ul></div>` : ''}
  <div><h2>${L('نتيجتك في كل مجال', 'Your result by topic')}</h2><ul class="rows">${d.topics.map(x => `<li><div>${icon(x.k)}<span><b>${cat(x.k)}</b><small>${x.note}</small>${bar(x.r, x.t || 1)}</span><em>${x.t ? L(`${x.r} صح من ${x.t}`, `${x.r} of ${x.t} correct`) : ''}<br>${x.exam}</em></div></li>`).join('')}</ul></div>
  <div><h2>${L('تعمل إيه بعد كده؟', 'What to do next')}</h2><ol class="how">${d.todo.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ol></div>
  <p class="mute small">${REPORT_NOTE()}</p>
  ${any ? `<div class="stack tight tools2"><button class="main" data-act="image">${L('احفظ التقرير صورة', 'Save the report as an image')}</button><button data-act="print">${L('اطبعه أو احفظه PDF', 'Print it or save it as PDF')}</button><a class="btn" href="#notes">${L('اللي اتعلمته وأفكارك، ابعتها لنفسك', 'What you learned and your ideas, send it to yourself')}</a><p id="saved" class="mute" role="status"></p><div id="shot"></div>${tell(L(`مستواي في حل مشاكل البيزنس: ${d.level}. نجحت في ${Object.keys(CATS).filter(passed).length} من ${Object.keys(CATS).length} مجالات. جرب إنت كمان.`, `My level in solving business problems: ${d.level}. I passed ${Object.keys(CATS).filter(passed).length} of ${Object.keys(CATS).length} topics. Try it yourself.`))}</div>` : go('home', L('ابدأ أول خطوة', 'Take the first step'))}</section>`;
}
// التقرير كصورة طويلة. مرسومة هنا على الجهاز، ومابتتبعتش لحد.
async function reportImage() {
  const d = reportData(), rtl = !isEn(), W = 1080, M = 70, F = '"IBM Plex Sans Arabic",Tahoma,sans-serif', T = `Lalezar,${F}`;
  await Promise.all(['400 60px Lalezar', '400 30px "IBM Plex Sans Arabic"', '600 30px "IBM Plex Sans Arabic"'].map(f => document.fonts.load(f, 'ابجد Abc').catch(() => {})));
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); let y = 0, live = false;
  const X = x => rtl ? W - x : x;
  const box = (x, w, h, c, r = 24, top = y) => { if (!live || w <= 0) return; g.fillStyle = c; g.beginPath(); g.roundRect(rtl ? W - x - w : x, top, w, h, r); g.fill(); };
  // سطر أو أكتر من عند x. بيرجع عدد السطور.
  const text = (t, x, top, size, c, { w = W - 2 * M, b = 400, f = F, at = 'start' } = {}) => {
    g.font = `${b} ${size}px ${f}`; g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = at === 'center' ? 'center' : at === 'end' ? (rtl ? 'left' : 'right') : rtl ? 'right' : 'left'; g.fillStyle = c;
    const lines = []; for (const p of String(t).split(' ')) { const l = lines.at(-1); if (l != null && g.measureText(l + ' ' + p).width <= w) lines[lines.length - 1] = l + ' ' + p; else lines.push(p); }
    if (live) lines.forEach((l, i) => g.fillText(l, X(x), top + size + i * size * 1.45));
    return lines.length * size * 1.45;
  };
  const head = t => { y += 40; y += text(t, M, y, 38, '#1a1f2b', { b: 600 }) + 14; };
  const cells = l => { const w = (W - 2 * M - 20 * (l.length - 1)) / l.length; l.forEach(([n, t, bg, c], i) => { const x = M + i * (w + 20); box(x, w, 150, bg); text(n, x + w / 2, y + 12, 58, c, { f: T, at: 'center', w }); text(t, x + w / 2, y + 90, 27, '#1a1f2b', { at: 'center', w }); }); y += 150; };
  const paint = () => {
    y = 0; box(0, W, 330, '#0b6573', 0); text(L('لو مكانك: مشاكل بيزنس حقيقية', 'Your Call: real business problems'), M, 48, 30, '#fff'); text(L('تقريرك في حل المشاكل', 'Your problem solving report'), M, 102, 68, '#fff', { f: T }); text([d.name && `\u2068${d.name}\u2069`, d.date].filter(Boolean).join(L('، ', ', ')), M, 226, 34, '#fff', { b: 600 });
    y = 370; box(M, W - 2 * M, 250, '#ffc93c', 30); text(L('مستواك', 'Your level'), W / 2, y + 16, 30, '#231a00', { at: 'center' }); text(d.level, W / 2, y + 64, 84, '#231a00', { f: T, at: 'center' }); text(state(d), W / 2, y + 186, 30, '#231a00', { at: 'center' }); y += 250;
    y += 24; const half = (W - 2 * M - 24) / 2; [[L('نقطة قوتك', 'Your strength'), d.up ? cat(d.up) : L('لسه مش واضحة', 'Not clear yet')], [L('محتاج تقوي', 'To strengthen'), d.low ? cat(d.low) : L('مفيش حاجة واضحة لسه', 'Nothing clear yet')]].forEach(([a, b], i) => { const x = M + i * (half + 24); box(x, half, 130, '#f1f3f5'); text(a, x + 28, y + 14, 27, '#545e6f'); text(b, x + 28, y + 58, 34, '#1a1f2b', { b: 600, w: half - 40 }); }); y += 130;
    head(L('خلصت إيه؟', 'What you finished')); cells(d.stats.map(([n, t]) => [n, t, '#f1f3f5', '#0b6573']));
    if (d.fits) { head(L('قراراتك في المشاكل', 'Your decisions')); cells(d.fits.map(([f, n, t]) => [n, t, { good: '#dff5e7', dep: '#f1f3f5', bad: '#fde8e4' }[f], { good: '#0c6a3a', dep: '#1a1f2b', bad: '#a3271b' }[f]])); }
    head(L('نتيجتك في كل مجال', 'Your result by topic'));
    d.topics.forEach(t => { text(cat(t.k), M, y, 32, '#1a1f2b', { b: 600 }); text(t.t ? L(`${t.r} صح من ${t.t}`, `${t.r} of ${t.t} correct`) : '', W - M, y, 28, '#1a1f2b', { at: 'end' }); box(M, W - 2 * M, 16, '#dde1e6', 8, y + 54); box(M, (W - 2 * M) * (t.t ? t.r / t.t : 0), 16, COLOR[t.k], 8, y + 54); text(t.note, M, y + 78, 26, '#545e6f'); text(t.exam, W - M, y + 78, 26, '#545e6f', { at: 'end' }); y += 140; });
    head(L('تعمل إيه بعد كده؟', 'What to do next')); d.todo.forEach(([, t], i) => { text(`${i + 1}.`, M, y, 30, '#0b6573', { b: 600 }); y += text(t, M + 44, y, 30, '#1a1f2b', { w: W - 2 * M - 44 }) + 12; });
    y += 34; y += text(REPORT_NOTE(), M, y, 25, '#545e6f'); y += 50;
  };
  paint(); cv.width = W; cv.height = Math.ceil(y); live = true; g.fillStyle = '#fff'; g.fillRect(0, 0, W, cv.height); paint();
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
let shotUrl = '';
async function saveImage() {
  const say = t => { if ($('saved')) $('saved').textContent = t; }; say(L('بنجهز الصورة...', 'Preparing the image...'));
  try {
    const blob = await reportImage(); if (shotUrl) URL.revokeObjectURL(shotUrl); shotUrl = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = shotUrl; a.download = 'my-problem-solving-report.png'; document.body.append(a); a.click(); a.remove();
    if (!$('shot')) return;
    $('shot').innerHTML = `<img src="${shotUrl}" alt="${L('صورة التقرير', 'Report image')}">`; say(L('الصورة جاهزة. لو مانزلتش لوحدها، اضغط ضغطة طويلة على الصورة اللي تحت واحفظها.', "The image is ready. If it didn't download, press and hold the image below to save it."));
  } catch { say(L('الصورة ماتعملتش. جرب زرار الطباعة.', "The image couldn't be made. Try the print button.")); }
}

/* ---------- اللي اتعلمه الشخص وأفكاره، يبعتهم لنفسه ---------- */
const learned = () => CASES.filter(isDone), ideas = () => CASES.filter(c => s.runs[c.id]?.apply?.trim());
function notesText() {
  const i = ideas(), l = learned(), part = (t, a) => a.length ? `\n\n${t}\n${a.map(x => `- ${x}`).join('\n')}` : '';
  return L('اللي اتعلمته من موقع لو مكانك', 'What I learned on Your Call') + part(L('أفكاري لشغلي:', 'My ideas for my business:'), i.map(c => `${tr(c.title)}: ${s.runs[c.id].apply.trim()}`)) + part(L('الدروس:', 'The lessons:'), l.map(c => tr(c.lesson)));
}
// لينك الواتساب والإيميل بيقف لو النص طويل، فبياخدوا أوله بس.
const SEND_MAX = 1200;
function notesPage() {
  const i = ideas(), l = learned(), t = notesText(), long = t.length > SEND_MAX, cut = encodeURIComponent((long ? t.slice(0, t.lastIndexOf('\n', SEND_MAX) > 200 ? t.lastIndexOf('\n', SEND_MAX) : SEND_MAX) : t) + `\n\n${linkTo()}`);
  const subject = encodeURIComponent(L('اللي اتعلمته وأفكاري', 'What I learned and my ideas'));
  if (!i.length && !l.length) return `${backTop()}<section class="stack"><h1 tabindex="-1">${L('اللي اتعلمته وأفكارك', 'What you learned and your ideas')}</h1><p>${L('لسه فاضية. بعد أول مشكلة تحلها هتلاقي هنا الدرس بتاعها واللي كتبته لشغلك.', 'Still empty. After your first solved problem you will find its lesson and your own notes here.')}</p>${goNext(next())}</section>`;
  return `${backTop()}<section class="stack"><div><h1 tabindex="-1">${L('اللي اتعلمته وأفكارك', 'What you learned and your ideas')}</h1><p class="mute">${L('ابعتها لنفسك عشان ترجع لها وقت الشغل.', 'Send it to yourself so you can use it at work.')}</p></div>
  <div class="stack tight"><div class="two"><a class="btn main" target="_blank" rel="noopener" href="https://wa.me/?text=${cut}">${L('ابعتها على واتساب', 'Send on WhatsApp')}</a><a class="btn" target="_blank" rel="noopener" href="mailto:?subject=${subject}&body=${cut}">${L('ابعتها بالإيميل', 'Send by email')}</a><button data-act="copyNotes">${L('انسخها كلها', 'Copy it all')}</button></div><p id="copied" class="ok" role="status"></p>
  <p class="mute small">${long ? L('الكلام طويل، فالواتساب والإيميل هياخدوا أوله بس. لو عايزه كله، انسخه.', 'This is long, so WhatsApp and email take only the first part. Copy it to get everything.') : ''} ${L('إنت اللي بتختار تبعتها لمين. الموقع مابيشوفهاش.', 'You choose who gets it. The site does not see it.')}</p></div>
  ${i.length ? `<h2>${L('أفكارك لشغلك', 'Your ideas for your business')}</h2>${i.map(c => `<div class="card"><b>${tr(c.title)}</b><p class="note">${esc(s.runs[c.id].apply)}</p></div>`).join('')}` : ''}
  ${l.length ? `<h2>${L('الدروس اللي اتعلمتها', 'The lessons you took away')}</h2><ul class="rows">${l.map(c => `<li><div>${icon(c.cat)}<span><b>${tr(c.lesson)}</b><small>${tr(c.title)}</small></span></div></li>`).join('')}</ul>` : ''}</section>`;
}

/* ---------- اقترح مشكلة: بتتبعت لوحدها من غير اسم ---------- */
let sending = '', idea = '';
function suggest() {
  return `${backTop()}<section class="stack"><div><h1 tabindex="-1">${L('اقترح مشكلة', 'Suggest a problem')}</h1><p class="mute">${L('قابلتك مشكلة في شغلك ومش موجودة هنا؟ اكتبها، ولو لقينا حالة حقيقية شبهها هنضيفها.', "Did you face a business problem that isn't here? Write it, and if we find a real case like it we'll add it.")}</p></div>
  ${sending === 'ok' ? `<div class="card yes"><b>${icon('tick')}${L('وصلت، شكراً', 'Received, thank you')}</b><p>${L('هنراجعها وندور على حالة حقيقية شبهها.', "We'll review it and look for a real case like it.")}</p></div><button data-act="another">${L('اقترح مشكلة تانية', 'Suggest another')}</button>`
    : `<div><label for="idea">${L('إيه المشكلة؟', 'What is the problem?')}</label><textarea id="idea" maxlength="600" placeholder="${L('مثلاً: شريكي عايز يخرج ومختلفين على قيمة الشركة', 'For example: my partner wants out and we disagree on what the company is worth')}">${esc(idea)}</textarea></div>
  <p class="mute small">${L('الكلام ده هيتبعت لصاحب الموقع من غير اسمك، ومش هنقدر نرد عليك. ماتكتبش أسماء ناس أو أرقام تليفونات.', "This is sent to the site owner without your name, and we can't reply. Please leave out people's names and phone numbers.")}</p>
  <button class="main" data-act="sendIdea" ${idea.trim().length < 10 || sending === 'now' ? 'disabled' : ''}>${sending === 'now' ? L('بتتبعت...', 'Sending...') : L('ابعتها', 'Send')}</button><p role="status">${sending === 'fail' ? L('ماوصلتش. اتأكد من النت وجرب تاني.', "It didn't arrive. Check your connection and try again.") : ''}</p>`}</section>`;
}
async function sendIdea() {
  sending = 'now'; draw(false);
  sending = await post({ id: newId(), suggest: true, text: idea.trim(), role: s.me.role || '' }) ? 'ok' : 'fail';
  if (sending === 'ok') idea = '';
  if (here() === 'suggest') draw(false);
}

function me() {
  const lab = { role: L('دورك', 'Your role'), stage: L('مرحلتك', 'Your stage'), field: L('مجالك', 'Your field') };
  const sc = order().map(k => [k, ...score(k)]).filter(x => x[2]);
  return `${backTop()}<section class="stack"><h1 tabindex="-1">${s.me.name ? esc(s.me.name) : L('حسابك', 'Your account')}</h1>
  <dl class="card"><div><dt>${L('مستواك', 'Your level')}</dt><dd>${lv(level())}</dd></div>${Object.entries(lab).filter(([k]) => s.me[k]).map(([k, t]) => `<div><dt>${t}</dt><dd>${tr(INTRO.find(i => i.key === k).opts[s.me[k]]?.[0] || '')}</dd></div>`).join('')}${s.me.pain?.length ? `<div><dt>${L('هنبدأ بـ', 'Starting with')}</dt><dd>${s.me.pain.map(cat).join(L('، ', ', '))}</dd></div>` : ''}</dl>
  ${go('report', L('شوف تقريرك', 'See your report'))}<a class="btn" href="#notes">${L('اللي اتعلمته وأفكارك', 'What you learned and your ideas')}</a>
  <div class="two"><button data-act="edit">${s.me.role ? L('غير إجاباتي', 'Change my answers') : L('عرفنا بنفسك (اختياري)', 'Tell us about you (optional)')}</button>${go('level', L('مستواك وطريقك', 'Your level and path')).replace(' main', '')}</div>
  ${SHEET_URL ? `<div class="card"><b>${s.me.share === 'yes' ? L('إجاباتك بتتحفظ عند صاحب الموقع', 'Your answers are saved with the site owner') : L('إجاباتك على جهازك بس', 'Your answers are on your device only')}</b><p>${s.me.share === 'yes' ? L('لو وقفت الحفظ، بياناتك هتتمسح من عنده.', 'If you stop saving, your data is deleted from the owner\'s sheet.') : tr(SHARE_STEP.hint)}</p><button data-act="share">${s.me.share === 'yes' ? L('وقف الحفظ وامسح بياناتي', 'Stop saving and delete my data') : L('موافق، احفظها', 'I agree, save them')}</button></div>` : ''}
  <h2>${L('إجاباتك في كل مجال', 'Your answers by topic')}</h2>${sc.length ? `<ul class="rows plain">${sc.map(([k, r, t]) => `<li><div>${icon(k)}<span><b>${cat(k)}</b>${bar(r, t)}</span><em>${L(`${r} صح من ${t}`, `${r} of ${t} correct`)}</em></div></li>`).join('')}</ul>` : `<p class="mute">${L('هيظهر هنا بعد أول سؤال تجاوبه.', 'This appears after your first answer.')}</p>`}
  <button data-act="wipe">${L('امسح كل حاجة وابدأ من الأول', 'Delete everything and start over')}</button><div id="sure" class="card" hidden><p>${L(`هتمسح إجاباتك وأفكارك من على الجهاز ده${s.id ? ' ومن عند صاحب الموقع' : ''}؟`, `Delete your answers and ideas from this device${s.id ? ' and from the site owner\'s sheet' : ''}?`)}</p><div class="two"><button data-act="wipeYes">${L('أيوه، امسح', 'Yes, delete')}</button><button data-act="wipeNo">${L('لأ', 'No')}</button></div></div>
  <p class="mute small">${L('الوقايع والأرقام من المصادر المكتوبة في آخر كل حالة. الأسئلة وتقييم الحلول تحليل للتعليم، مش استشارة مالية أو قانونية.', 'Facts and numbers come from the sources listed at the end of each case. The questions and the assessment of options are analysis for learning, not financial or legal advice.')}</p></section>`;
}

/* ---------- الحالة ---------- */
// التلميح: 1 ظهر الكلام، 2 اتشالت إجابة غلط. مؤقت، ومابيأثرش على النتيجة.
const hinted = {};
function hintBox(key, text, cut) {
  if (!hinted[key]) return `<button class="ghost hint" data-hint="${key}">${L('محتاج تلميح؟', 'Need a hint?')}</button>`;
  return `<div class="card tip"><b id="tip" tabindex="-1">${L('تلميح', 'Hint')}</b><p>${L(...text)}</p>${!cut ? '' : hinted[key] === 1 ? `<button data-hint="${key}">${L('لسه محتار؟ شيل إجابة غلط', 'Still stuck? Remove a wrong answer')}</button>` : `<p class="mute">${L('شلنا إجابة غلط. فاضل اتنين.', 'One wrong answer removed. Two left.')}</p>`}</div>`;
}
function quiz(q, seed, a, part) {
  const done = !!a, key = part === 'les' ? seed : seed.replace(/(cause|twist)$/, x => '.' + x[0]), tip = part !== 'exam' && HINTS[key];
  const cut = !done && hinted[key] === 2 ? shuffle(q.wrong, seed)[0] : '';
  return `<h2 id="qq">${tr(q.q)}</h2><div class="stack tight" role="group" aria-labelledby="qq">${shuffle([q.right, ...q.wrong], seed).map(t => {
    const st = done ? (t === q.right ? 'right' : t === a ? 'wrong' : 'off') : t === cut ? 'off' : '';
    return `<button class="pick ${st}" data-ans="${part}" data-v="${esc(t)}" ${done || t === cut ? 'disabled' : ''}><span>${tr(t)}</span>${st === 'right' ? `<em>${L('الإجابة الأقرب', 'Best answer')}</em>` : st === 'wrong' ? `<em>${L('اختيارك', 'Your choice')}</em>` : ''}</button>`;
  }).join('')}</div>${!done && tip ? hintBox(key, tip, true) : ''}<div aria-live="polite">${done ? `<div class="card ${a === q.right ? 'yes' : 'no'}" id="why"><b>${icon(a === q.right ? 'tick' : 'cross')}${a === q.right ? L('صح', 'Correct') : L('مش الأقرب', 'Not the best answer')}</b><p>${tr(q.why)}</p></div>` : ''}</div>`;
}
const recap = c => `<details class="recap"><summary>${L('ارجع للمشكلة', 'See the problem again')}</summary><p>${tr(c.setup)}</p></details>`;

const BODY = [
  (c, r) => `<div class="split"><div class="stack"><p class="kick">${r.done || r.peek ? cat(c.cat) : L('شركة حقيقية. هتعرف هي مين بعد ما تقرر', "A real company. You'll find out who after you decide")}</p><h1 tabindex="-1">${tr(c.title)}</h1><p class="story">${tr(c.setup)}</p></div><div class="stack">${quiz(c.cause, c.id + 'cause', r.cause, 'cause')}</div></div>`,
  (c, r) => `<div class="split"><div class="stack"><h1 tabindex="-1" id="qq">${tr(c.ask)}</h1>${recap(c)}</div><div class="stack"><div class="stack tight" role="group" aria-labelledby="qq">${shuffle(c.options.map((o, i) => i), c.id).map(i => `<button class="pick" data-pick="${i}" aria-pressed="${r.pick === i}"><span>${tr(c.options[i].t)}</span></button>`).join('')}</div>${r.pick == null ? hintBox(c.id + '.p', PICK_HINT[c.cat]) : ''}
    <div><label for="note">${L('ليه؟ (اختياري)', 'Why? (optional)')}</label><textarea id="note" placeholder="${L('اكتب السبب، أو حل تاني بتفكر فيه', 'Write your reason or another solution')}">${esc(r.note || '')}</textarea></div></div></div>`,
  (c, r) => `<div class="split"><div class="stack"><p class="kick">${r.pick != null && r.pick === c.did ? L('فكرت زيهم. الشركة دي هي', 'You thought like them. The company is') : L('الشركة دي هي', 'The company is')}</p><h1 tabindex="-1" class="co">${firm(c)}</h1><p class="mute">${tr(c.year)}</p><div class="card"><b>${L('الشركة اختارت', 'The company chose')}</b><p>${tr(c.options[c.did].t)}</p>${r.pick != null ? `<b>${L('إنت اخترت', 'You chose')}</b><p>${r.pick === c.did ? L('نفس الاختيار', 'The same option') : tr(c.options[r.pick].t)}</p>` : ''}</div><div class="fig"><strong><bdi${tr(c.big).includes('←') ? ' dir="rtl"' : ''}>${tr(c.big)}</bdi></strong><span>${tr(c.bigL)}</span></div></div><div class="stack"><p class="story">${tr(c.story)}</p><p class="story">${tr(c.result)}</p></div></div>`,
  (c, r) => `<div><h1 tabindex="-1">${L(...STEPS[3])}</h1><p class="mute">${L('اللي الشركة عملته مش دايماً الصح. ده تحليلنا، مش كلام المصدر.', "What the company did isn't always right. This is our analysis, not the source's.")}</p></div><div class="grid">${c.options.map((o, i) => `<div class="card sol ${o.fit}"><div class="tags"><em>${L(...FIT[o.fit])}</em>${i === c.did ? `<i>${L('الشركة', 'Company')}</i>` : ''}${i === r.pick ? `<i>${L('إنت', 'You')}</i>` : ''}</div><b>${tr(o.t)}</b><p>${tr(o.n)}</p></div>`).join('')}</div>`,
  (c, r) => `<p class="mute">${L('نفس الموقف بظروف مختلفة', 'The same situation, different conditions')}</p><h1 tabindex="-1">${L(...STEPS[4])}</h1>${recap(c)}${quiz(c.twist, c.id + 'twist', r.twist, 'twist')}`,
  (c, r) => `<h1 tabindex="-1">${L('الدرس', 'The lesson')}</h1><p class="story"><b>${tr(c.lesson)}</b></p><div><label for="apply">${tr(c.apply)}</label><textarea id="apply" placeholder="${L('اكتبها لنفسك. هتلاقيها في حسابك', "Write it for yourself. You'll find it in your account")}">${esc(r.apply || '')}</textarea></div>
    <div><h2>${L('المصدر', 'Source')}</h2><ul class="src">${c.src.map(x => `<li><a href="${x.u}" target="_blank" rel="noopener"><bdi>${tr(x.t)}</bdi></a></li>`).join('')}</ul></div>${gain(c.id)}${tell(`${tr(c.title)}. ${L('لو كنت مكانهم، هتعمل إيه؟', 'What would you do in their place?')}`, c.id)}`
];
const ready = (r, step) => step === 0 ? !!r.cause || r.peek : step === 1 ? r.pick != null || r.peek : step === 4 ? !!r.twist || r.peek : true;

function caseView(c) {
  const r = run(c.id), last = r.step === 5, nx = last && next(c.id);
  return `<div class="top"><a class="ghost" href="#topic-${c.cat}">${L('خروج', 'Exit')}</a><span>${of(r.step + 1, 6)}: ${L(...STEPS[r.step])}</span></div>${segs(r.step + 1, 6)}
  <section class="stack body">${BODY[r.step](c, r)}</section>
  <div class="foot">${backBtn(r.step ? 'back' : 'goBack')}${last ? goNext(nx) : `<button class="main" data-act="next" ${ready(r, r.step) ? '' : 'disabled'}>${L('كمل', 'Continue')}</button>`}</div>
  ${last ? `<button class="ghost again" data-act="again">${L('حل المشكلة دي من الأول', 'Solve this problem again')}</button>` : ''}`;
}

/* ---------- التنقل ---------- */
// جوه جوجل سكريبت الصفحة بتبقى في إطار، فالعنوان بيتغير عن طريق google.script.history.
const G = window.google?.script?.history;
let route = G ? '' : location.hash.slice(1);
const here = () => route;
// trail: الصفحات اللي الشخص عدى عليها، عشان "رجوع" ترجعه للي قبلها. ولو داخل من لينك مباشر، up بترجعه للمجال أو للخطة.
const trail = [];
function move(id) {
  if (id === route) return;
  if (trail.at(-1) === id) trail.pop(); else trail.push(route);
  route = id;
}
const up = () => { const h = here(); return byId(h) || lessonOf(h) || examOf(h) ? 'topic-' + item(h).k : 'home'; };
function nav(id) {
  move(id);
  if (G) { G.push({}, {}, id); draw(); }
  else if (location.hash.slice(1) !== id) location.hash = id;
  else draw();
}
let mode = '';
if (!s.level) { if (s.ready && !s.check) s.level = 'beg'; if (!s.ready) s.started = false; }
function draw(top = true) {
  const h = here(), c = byId(h), ls = lessonOf(h), ex = examOf(h), k = h.startsWith('topic-') && h.slice(6);
  if (!s.ready && (h === 'ask' || (h === 'suggest' && SHEET_URL) || CATS[k])) mode = CATS[k] ? 'topic' : h;
  else if (!s.ready && !c && !ls && !ex) mode = s.intro >= 0 && s.started ? 'intro' : 'welcome';
  else if (!c && !ls && !ex && !s.level && s.check) mode = 'check';
  else if (h === 'guide') mode = 'welcome';
  else mode = c ? 'case' : ls ? 'lesson' : ex ? 'exam' : k && CATS[k] ? 'topic' : h === 'ask' ? 'ask' : h === 'me' ? 'me' : h === 'report' ? 'report' : h === 'notes' ? 'notes' : h === 'suggest' && SHEET_URL ? 'suggest' : h === 'level' ? 'level' : 'home';
  if (c) { s.last = c.id; const r = run(c.id); if (r.step === 5 && r.pick != null && !r.done) { r.done = true; fresh = c.id; } save(); }
  app.innerHTML = { welcome, intro, check, level: levelPage, home, ask, me, report, suggest, notes: notesPage, topic: () => topic(k), lesson: () => lesson(h), exam: () => exam(h), case: () => caseView(c) }[mode]();
  $('nav').hidden = ['case', 'lesson', 'exam', 'check'].includes(mode) || !s.ready; document.body.className = mode; const ck = k || (c || ls || ex ? item(h).k : ''); document.body.style.setProperty('--c', COLOR[ck] || COLOR.team);
  document.querySelectorAll('#nav a').forEach(a => a.hash.slice(1) === (mode === 'welcome' ? 'guide' : ['topic', 'level'].includes(mode) ? 'home' : ['report', 'notes'].includes(mode) ? 'me' : mode === 'suggest' ? 'ask' : mode) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = c || ls || ex ? item(h).title : L('لو مكانك | مشاكل بيزنس حقيقية وحلولها', 'Your Call | Real business problems and solutions');
  fresh = '';
  sync(() => s, save);
  if (top) { scrollTo(0, 0); app.querySelector('h1')?.focus({ preventScroll: true }); }
}

const ACT = {
  goBack() { nav(trail.at(-1) ?? up()); },
  tryNext() { tryAt++; tried = null; },
  start() { s.ready = true; s.level ||= 'beg'; save(); nav('home'); },
  noask() { s.noask = true; },
  introBack() { if (s.intro) s.intro--; else { s.ready = true; s.started = false; } },
  introNext() { if (s.intro < ASKS.length - 1) s.intro++; else { s.ready = true; s.intro = 0; if (s.me.share !== 'yes') unshare(s); if (here() && here() !== 'home') { save(); nav('home'); return; } } },
  ckBack() { if (s.check.i) s.check.i--; else ACT.ckOut(); },
  ckOut() { s.level = s.was || 'beg'; delete s.check; },
  ckNext() {
    const c = s.check; if (c.i < PLACEMENT.length - 1) { c.i++; return; }
    s.level = estimate(); c.i = 0; save(); nav('level');
  },
  ckSkip() { if (s.check.i >= CK_MIN) { s.check.ans.length = s.check.i; s.level = estimate(); s.check.i = 0; save(); nav('level'); return; } ACT.ckOut(); },
  ckAgain() { s.was = s.level; s.check = { i: 0, ans: [] }; delete s.level; },
  edit() { s.ready = false; s.started = true; s.intro = 0; },
  exNext() { const r = s.ex[here()]; r.i++; const n = examOf(here()).filter((q, i) => r.ans[i] === q.right).length; if (r.i === examOf(here()).length) fresh = here(), r.best = Math.max(r.best ?? 0, n); },
  exBack() { s.ex[here()].i--; },
  exAgain() { const r = s.ex[here()]; r.i = 0; r.ans = []; },
  next() { run(here()).step++; }, back() { run(here()).step--; },
  again() { const a = run(here()).apply; s.runs[here()] = { step: 0, apply: a }; },
  share() { if (s.me.share === 'yes') { s.me.share = 'no'; unshare(s); } else s.me.share = 'yes'; },
  wipeYes() { unshare(s); s = { ...EMPTY(), forget: s.forget, lang: s.lang, theme: s.theme }; save(); nav(''); trail.length = 0; }
};
function copyText(t, b) {
  const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select();
  const ok = document.execCommand('copy'); a.remove(); b.focus({ preventScroll: true }); return ok;
}
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.act === 'wipe' || d.act === 'wipeNo') { $('sure').hidden = d.act === 'wipeNo'; return; }
  if (d.act === 'copyNotes') { const t = `${notesText()}\n\n${linkTo()}`; $('copied').textContent = copyText(t, b) ? L('اتنسخت. الصقها في أي مكان.', 'Copied. Paste it anywhere.') : L('ماتنسختش. جرب الواتساب أو الإيميل.', 'Could not copy. Try WhatsApp or email.'); return; }
  if (d.act === 'sendIdea') { sendIdea(); return; }
  if (d.act === 'another') { sending = ''; draw(); return; }
  if (d.act === 'print') { print(); return; }
  if (d.act === 'image') { saveImage(); return; }
  if (d.act === 'tryNext') { ACT.tryNext(); draw(false); $('try').closest('section').scrollIntoView(); $('try').focus({ preventScroll: true }); }
  else if (d.act) { ACT[d.act](); save(); draw(); }
  else if (d.intro) {
    const st = ASKS[s.intro];
    if (st.max) { const v = s.me[st.key] || []; s.me[st.key] = v.includes(d.intro) ? v.filter(x => x !== d.intro) : [...v, d.intro].slice(-st.max); }
    else s.me[st.key] = d.intro;
    if (isAuto(st)) { ACT.introNext(); save(); draw(); return; }
    save(); draw(false); app.querySelector(`[data-intro="${d.intro}"]`).focus();
  }
  else if (d.ck) { s.check.ans[s.check.i] = d.ck; ACT.ckNext(); save(); draw(); }
  else if (d.copy) {
    $('copied').textContent = copyText(`${$('msg').textContent}\n${d.copy}`, b) ? L('اتنسخت. الصقها في أي مكان.', 'Copied. Paste it anywhere.') : d.copy;
  }
  else if (d.try) { tried = +d.try; draw(false); $('reveal').scrollIntoView({ block: 'nearest' }); $('reveal').focus({ preventScroll: true }); }
  else if (d.lvl) { s.level = d.lvl; save(); draw(); }
  else if (d.ans) {
    if (d.ans === 'les') { s.les[here()] = d.v; fresh = here(); } else if (d.ans === 'exam') { const r = s.ex[here()]; r.ans[r.i] = d.v; } else run(here())[d.ans] = d.v;
    save(); draw(false); $('why').scrollIntoView({ block: 'nearest' }); app.querySelector('.foot .main').focus({ preventScroll: true });
  }
  else if (d.hint) { hinted[d.hint] = (hinted[d.hint] || 0) + 1; draw(false); $('tip').focus({ preventScroll: true }); $('tip').parentNode.scrollIntoView({ block: 'nearest' }); }
  else if (d.pick) { run(here()).pick = +d.pick; save(); draw(false); app.querySelector(`[data-pick="${d.pick}"]`).focus({ preventScroll: true }); }
  else if (d.q) { s.q = d.q; $('q').value = d.q; $('hits').innerHTML = hits(); save(); }
  else if (d.peek) { const r = run(d.peek); r.peek = true; r.step = 3; save(); nav(d.peek); }
});
app.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { s.q = t.value; $('hits').innerHTML = hits(); }
  if (t.id === 'idea') { idea = t.value; app.querySelector('[data-act=sendIdea]').disabled = idea.trim().length < 10; }
  if (t.id === 'name') s.me.name = t.value.trim();
  if (t.id === 'note' || t.id === 'apply') run(here())[t.id] = t.value;
  save();
});
app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'name' && (ASKS[s.intro].key === 'name' || s.me.share)) { ACT.introNext(); save(); draw(); } });
// زرار اللغة وزرار الوضع الليلي في أول الصفحة. من غير اختيار، الألوان بتمشي مع الجهاز.
function frame() {
  dress(s);
  document.querySelectorAll('[data-en]').forEach(e => { e.dataset.ar ??= e.textContent; e.textContent = L(e.dataset.ar, e.dataset.en); });
  document.querySelector('footer a[href$="/library/"]').href = `https://law-makanak.pages.dev${L('', '/en')}/library/`;
  $('nav').setAttribute('aria-label', L('الأقسام', 'Sections'));
  const night = document.documentElement.dataset.theme === 'dark', name = night ? L('الوضع النهاري', 'Light mode') : L('الوضع الليلي', 'Dark mode');
  $('theme').innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[night ? 'sun' : 'moon']}</svg>`;
  $('theme').setAttribute('aria-label', name); $('theme').title = name;
  $('lang').textContent = L('English', 'عربي'); $('lang').lang = L('en', 'ar');
}
const setLang = l => { s.lang = l; save(); frame(); draw(false); };
$('lang').addEventListener('click', () => setLang(isEn() ? 'ar' : 'en'));
$('theme').addEventListener('click', () => { s.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; save(); frame(); });
dark.addEventListener('change', frame);
// رابط آخره ?lang=en بيفتح إنجليزي لأول مرة، إلا لو الشخص اختار لغة قبل كده.
// لينك آخره ?case=... بيفتح مشكلة أو درس معين على طول.
const asked = id => id && (byId(id) || lessonOf(id)) ? id : '';
const askLang = l => { if (!s.lang && (l === 'en' || l === 'ar')) { s.lang = l; frame(); } };
frame();
if (G) {
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); nav(a.getAttribute('href').slice(1)); } });
  G.setChangeHandler(e => { move(e.location.hash || ''); draw(); });
  google.script.url.getLocation(l => { askLang(l.parameter?.lang); route = l.hash || asked(l.parameter?.case) || route; draw(); });
} else { const u = new URLSearchParams(location.search); askLang(u.get('lang')); route ||= asked(u.get('case')); addEventListener('hashchange', () => { move(location.hash.slice(1)); draw(); }); }
draw();
}

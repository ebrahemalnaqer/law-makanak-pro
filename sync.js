// رابط جوجل شيت (بينتهي بـ /exec). لو فاضي، الموقع بيشتغل عادي ومابيبعتش أي بيانات.
const SHEET_URL = '';
if (!SHEET_URL) document.querySelector('footer a[href="#suggest"]').remove();
const SHARE_STEP = { key: 'share', q: 'تسمح نحفظ إجاباتك؟',
  hint: 'هيتحفظ اسمك وإجاباتك هنا وعلى المشاكل في جوجل شيت عند Ebrahem Alnaqer، عشان يعرف مين بيستخدم الموقع ويحسنه. اللي بتكتبه لنفسك في الملاحظات مابيتبعتش. تقدر تمسح بياناتك في أي وقت من صفحة حسابي.',
  opts: { yes: ['موافق'], no: ['لأ، خليها على جهازي بس'] } };
if (SHEET_URL) { INTRO.find(q => q.key === 'name').hint = 'اختياري.'; INTRO.push(SHARE_STEP); }

const post = body => fetch(SHEET_URL, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
  .then(r => r.json()).then(r => r.ok === true).catch(() => false);
const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');

function payload(s) {
  const answers = [], ok = (c, p) => { const a = s.runs[c.id][p]; return a ? a === c[p].right : null; };
  let right = 0, asked = 0;
  CASES.forEach(c => {
    if (!s.runs[c.id]) return;
    const cause = ok(c, 'cause'), twist = ok(c, 'twist');
    [cause, twist].forEach(v => { if (v !== null) { asked++; right += v; } });
    if (s.runs[c.id].done) answers.push({ case: c.id, cat: c.cat, title: c.title, cause, twist, pick: c.options[s.runs[c.id].pick]?.t || '' });
  });
  Object.entries(COURSE).forEach(([k, { lessons, exam }]) => {
    lessons.forEach((l, i) => { const a = s.les[`l-${k}-${i}`]; if (a) { asked++; right += a === l.right; } });
    PRO[k].forEach((l, i) => { const a = s.les[`p-${k}-${i}`]; if (a) { asked++; right += a === l.right; } });
    const x = s.ex['x-' + k];
    (x?.ans || []).forEach((a, i) => { asked++; right += a === exam[i].right; });
    if (x?.best != null) answers.push({ case: 'x-' + k, cat: k, title: 'اختبار ' + CATS[k][0], cause: null, twist: null, pick: `${x.best} من ${exam.length}` });
  });
  const cases = answers.filter(a => !a.case.startsWith('x-')).length, exams = Object.values(s.ex).filter(x => x.best >= 6).length;
  const { name, role, stage, field, pain } = s.me, count = p => Object.keys(s.les).filter(id => id[0] === p).length;
  return { name: name || '', role, stage, field, pain, done: cases, lessons: count('l'), exams, level: s.level || '', pro: count('p'), right, asked, answers };
}

// بيبعت بعد التعريف وبعد كل درس أو مشكلة أو اختبار. لو النت فصل، بيحاول تاني مع الخطوة اللي بعدها.
let busy = false, again = false;
async function sync(state, save) {
  if (!SHEET_URL) return;
  if (busy) { again = true; return; }
  busy = true;
  try {
    for (const id of [...(state().forget || [])]) {
      if (await post({ id, forget: true })) { const s = state(); s.forget = s.forget.filter(x => x !== id); save(); }
    }
    const s = state();
    if (!s.ready || s.me.share !== 'yes') return;
    const { answers, ...me } = payload(s), sent = s.sent || {};
    const fresh = answers.filter(a => sent[a.case] !== JSON.stringify(a));
    if (!fresh.length && s.sentMe === JSON.stringify(me)) return;
    s.id ||= newId(); save();
    const id = s.id;
    if (await post({ id, consent: true, ...me, answers: fresh }) && state().id === id) {
      const n = state(); n.sentMe = JSON.stringify(me); n.sent ||= {};
      fresh.forEach(a => { n.sent[a.case] = JSON.stringify(a); }); save();
    }
  } finally { busy = false; if (again) { again = false; sync(state, save); } }
}

// الشخص سحب موافقته أو مسح حسابه: بياناته تتمسح من الشيت كمان.
function unshare(s) {
  if (s.id) s.forget = [...(s.forget || []), s.id];
  delete s.id; delete s.sent; delete s.sentMe;
}

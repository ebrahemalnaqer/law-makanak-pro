// اللغة والوضع الليلي. العربي هو الأصل: الإجابات بتتحفظ وبتتبعت بالعربي، والإنجليزي عرض بس.
const EN = {
  cats: {
    sales: ['Sales', 'People look but don\'t buy'], marketing: ['Marketing', 'Nobody knows me, or ads are expensive'],
    pricing: ['Pricing', 'Not sure how to price, or discounts eat my profit'], money: ['Money and cash flow', 'Money runs out, or costs are high'],
    team: ['Team', 'Employees, delays and incentives'], partners: ['Partners and suppliers', 'Pressure from a supplier, big client or rival'],
    idea: ['Idea and product', 'Not sure anyone wants what I make']
  },
  intro: [
    { q: 'Which one are you?', opts: { ent: ['Entrepreneur', 'I have an idea or I\'m starting a project'], bd: ['Business developer', 'I grow a business through partnerships and sales'], owner: ['Business owner', 'I have a running business and manage it'] } },
    { q: 'What stage are you at?', opts: { idea: ['Still an idea', 'I haven\'t sold anything yet'], start: ['Just started', 'I have my first customers'], grow: ['Running and growing', 'I have steady income and want more'] } },
    { q: 'What field are you in?', opts: { shop: ['Shop or trade'], online: ['Online selling'], food: ['Food and restaurants'], service: ['Services'], tech: ['Software and apps'], factory: ['Manufacturing and workshops'] } },
    { q: 'What bothers you most?', hint: 'Choose one or two. We\'ll start with them.' },
    { q: 'What\'s your name?', hint: 'Optional.' },
    { q: 'May we save your answers?', hint: 'Your name and your answers here and on the problems are saved in a Google Sheet owned by Ebrahem Alnaqer, to know who uses the site and improve it. Your private notes are never sent. You can delete your data at any time from the My account page.', opts: { yes: ['I agree'], no: ['No, keep them on my device only'] } }
  ],
  levels: {
    beg: { name: 'Beginner', who: 'You\'re learning the basics and making your first decisions', steps: ['Short lessons with examples in each topic', 'Real problems with a clear decision', 'An exam to check that you understood'] },
    mid: { name: 'Intermediate', who: 'You know the basics and need to strengthen and widen them', steps: ['Lessons as a quick review', 'All the real problems, easy and hard', 'An exam at the end of each topic'] },
    pro: { name: 'Professional', who: 'You decide with numbers and need harder situations', steps: ['Number challenges, without the basic lessons', 'The hard real problems', 'An exam, and a step to apply to your business'] }
  }
};
const TR = new Map();
const pair = (ar, en) => {
  if (typeof ar === 'string') { if (typeof en === 'string' && !TR.has(ar)) TR.set(ar, en); }
  else if (ar && en) for (const k in en) pair(ar[k], en[k]);
};
// بتتنادى بعد ما كل المحتوى يتحمل.
function pairAll() {
  pair(CATS, EN.cats); pair(INTRO, EN.intro); pair(LEVELS, EN.levels);
  pair(COURSE, EN.course); pair(PRO, EN.pro); pair(PLACEMENT, EN.placement);
  CASES.forEach(c => pair(c, EN.cases[c.id]));
}
const isEn = () => document.documentElement.lang === 'en';
const tr = x => isEn() ? TR.get(x) ?? x : x;  // نص من المحتوى
const L = (ar, en) => isEn() ? en : ar;        // نص من الواجهة

// بيشتغل قبل ما الصفحة تترسم عشان الألوان والاتجاه مايتغيروش قدام الشخص.
const dark = matchMedia('(prefers-color-scheme: dark)');
function dress({ lang, theme } = {}) {
  const h = document.documentElement;
  h.lang = lang === 'en' ? 'en' : 'ar'; h.dir = lang === 'en' ? 'ltr' : 'rtl';
  h.dataset.theme = theme || (dark.matches ? 'dark' : 'light');
}
try { dress(JSON.parse(localStorage.getItem('real-business-cases')) || {}); } catch { dress(); }
